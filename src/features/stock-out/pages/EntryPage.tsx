import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import dayjs, { type Dayjs } from "dayjs";
import {
  App,
  Button,
  DatePicker,
  Empty,
  InputNumber,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  theme,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EditOutlined,
  EnvironmentOutlined,
  InboxOutlined,
  SearchOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import { useProductSearch } from "../../products/useProductSearch";
import { usePersons } from "../usePersons";
import { useKeyboardShortcut } from "../../../shared/hooks/useKeyboardShortcut";
import { useDebounce } from "../../../shared/hooks/useDebounce";
import {
  SetupWizard,
  type SetupWizardOption,
  type SetupWizardStep,
} from "../components/SetupWizard";
import {
  JOB_TYPES,
  WORKPLACE_OPTIONS,
  formatIssueDestination,
} from "../constants";
import { supabaseClient } from "../../../shared/lib/supabaseClient";
import { USE_MOCK } from "../../../shared/lib/config";
import { requirePermission } from "../../../shared/lib/authGuard";
import { reportErrorToServer } from "../../../shared/lib/httpError";
import { invalidateOnMutation } from "../../../shared/lib/queryKeys";
import { formatNumber } from "../../../shared/lib/format";
import type { OutboundLine, Product } from "../../../shared/types";

const { Title, Text } = Typography;

const getWizardMeta = (step: SetupWizardStep) => {
  if (step === "person") {
    return {
      title: "Pilih Nama Pekerja",
      placeholder: "Ketik atau pilih nama pekerja...",
    };
  }
  if (step === "job") {
    return {
      title: "Pilih Jenis Pekerjaan",
      placeholder: "Ketik atau pilih pekerjaan (Mechanical, Electrical, HVAC, Ducting)...",
    };
  }
  return {
    title: "Pilih Lokasi Pekerjaan",
    placeholder: "Ketik atau pilih lokasi pekerjaan...",
  };
};

export const EntryPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { message } = App.useApp();
  const { token } = theme.useToken();
  const queryClient = useQueryClient();
  const { persons } = usePersons();

  const initialPerson = searchParams.get("person") || "";
  const initialJob = searchParams.get("job") || "";
  const initialWorkplace = searchParams.get("workplace") || "";

  const [personName, setPersonName] = useState<string>(initialPerson);
  const [jobName, setJobName] = useState<string>(initialJob);
  const [workplaceName, setWorkplaceName] = useState<string>(initialWorkplace);
  const [selectedDate, setSelectedDate] = useState<Dayjs>(() => dayjs());
  const [isBreakdown, setIsBreakdown] = useState<boolean>(true);
  const [wizardOpen, setWizardOpen] = useState<boolean>(
    !initialPerson || !initialWorkplace,
  );
  const [wizardStep, setWizardStep] = useState<SetupWizardStep>("person");

  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebounce(keyword, 200);
  const { products, isLoading: isLoadingProducts } = useProductSearch(
    debouncedKeyword,
    30,
  );

  const [activeItem, setActiveItem] = useState<Product | null>(null);
  const [activeQty, setActiveQty] = useState<number>(1);
  const [lines, setLines] = useState<OutboundLine[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const searchRef = useRef<{ focus: () => void } | null>(null);
  const qtyRef = useRef<HTMLInputElement>(null);
  const phase = activeItem ? "quantity" : "search";

  const isToday = selectedDate.isSame(dayjs(), "day");
  const isYesterday = selectedDate.isSame(dayjs().subtract(1, "day"), "day");

  useEffect(() => {
    if (wizardOpen) return;
    if (phase === "search") {
      setTimeout(() => searchRef.current?.focus(), 100);
    } else if (phase === "quantity") {
      setTimeout(() => qtyRef.current?.focus(), 100);
    }
  }, [phase, wizardOpen]);

  // Pintasan '/' untuk langsung fokus ke kolom pencarian barang
  useKeyboardShortcut({
    key: "/",
    ignoreInputs: true,
    enabled: !wizardOpen && phase === "search",
    preventDefault: true,
    handler: () => searchRef.current?.focus(),
  });

  const handleWizardSelect = useCallback(
    (val: SetupWizardOption) => {
      if (wizardStep === "person") {
        setPersonName(val.name);
        setWizardStep("job");
      } else if (wizardStep === "job") {
        setJobName(val.name);
        setWizardStep("workplace");
      } else {
        setWorkplaceName(val.name);
        setWizardOpen(false);
        const params: Record<string, string> = {
          person: personName,
          workplace: val.name,
        };
        if (jobName) params.job = jobName;
        setSearchParams(params);
      }
    },
    [jobName, personName, setSearchParams, wizardStep],
  );

  const handleWizardBack = useMemo(() => {
    if (wizardStep === "job") return () => setWizardStep("person");
    if (wizardStep === "workplace") return () => setWizardStep("job");
    return undefined;
  }, [wizardStep]);

  const handleOpenEditSession = () => {
    setWizardStep(personName ? "job" : "person");
    setWizardOpen(true);
  };

  const handleProductSelect = (productId: number) => {
    const item = products.find((p) => p.id === productId);
    if (!item) return;
    if (item.stock <= 0) {
      message.error(`Stok ${item.name} sedang habis`);
      return;
    }
    setActiveItem(item);
    setActiveQty(1);
    setKeyword("");
  };

  const confirmQuantity = () => {
    if (!activeItem) return;
    if (activeQty <= 0) {
      message.warning("Jumlah minimal 1");
      return;
    }

    const existingQty =
      lines.find((l) => l.itemId === activeItem.id)?.quantity ?? 0;
    if (existingQty + activeQty > activeItem.stock) {
      message.warning(
        `Jumlah melebihi sisa stok! Maksimal tambahan: ${activeItem.stock - existingQty} ${activeItem.unit}`,
      );
      return;
    }

    setLines((prev) => {
      const idx = prev.findIndex((l) => l.itemId === activeItem.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + activeQty };
        return copy;
      }
      return [
        {
          itemId: activeItem.id,
          itemName: activeItem.name,
          size: activeItem.size,
          unit: activeItem.unit,
          maxStock: activeItem.stock,
          quantity: activeQty,
        },
        ...prev,
      ];
    });
    setActiveItem(null);
    setActiveQty(1);
  };

  const handleFinish = async () => {
    if (lines.length === 0) {
      message.warning("Tambahkan minimal 1 barang");
      return;
    }
    if (!personName || !workplaceName) {
      setWizardStep(!personName ? "person" : "workplace");
      setWizardOpen(true);
      return;
    }

    setIsSubmitting(true);
    try {
      requirePermission("edit_data", "Pengeluaran barang");
      if (!USE_MOCK) {
        const destination = formatIssueDestination(workplaceName, jobName);
        const { error } = await supabaseClient.rpc("issue_stock", {
          p_items: lines.map((l) => ({
            itemId: l.itemId,
            quantity: l.quantity,
            size: l.size,
            unit: l.unit,
            itemName: l.itemName,
          })),
          p_person: personName,
          p_destination: destination,
          p_breakdown: isBreakdown,
        });
        if (error) throw error;
      }
      message.success(`Pengeluaran ${lines.length} jenis barang berhasil disimpan!`);
      await invalidateOnMutation(queryClient, "stock-out");
      navigate("/dashboard");
    } catch (err) {
      reportErrorToServer(err, "EntryPage.handleFinish");
      message.error("Gagal menyimpan pengeluaran barang (cek izin akses atau stok)");
    } finally {
      setIsSubmitting(false);
    }
  };

  useKeyboardShortcut({
    key: "Enter",
    ctrlKey: true,
    enabled: lines.length > 0 && !isSubmitting && !wizardOpen && !activeItem,
    preventDefault: true,
    handler: handleFinish,
  });

  const wizardMeta = getWizardMeta(wizardStep);
  const wizardOptions: readonly SetupWizardOption[] =
    wizardStep === "person"
      ? persons
      : wizardStep === "job"
        ? JOB_TYPES
        : WORKPLACE_OPTIONS;

  const surfaceStyle = {
    borderRadius: 16,
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
    boxShadow: token.boxShadowTertiary,
  } as const;

  const kbdStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1px 6px",
    fontSize: 11,
    fontWeight: 600,
    lineHeight: "18px",
    borderRadius: 5,
    background: token.colorFillTertiary,
    border: `1px solid ${token.colorBorderSecondary}`,
    color: token.colorTextSecondary,
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
  } as const;

  const columns: ColumnsType<OutboundLine> = [
    {
      title: "Nama Barang",
      dataIndex: "itemName",
      render: (t: string, r: OutboundLine) => (
        <Space direction="vertical" size={0}>
          <Text strong>{t}</Text>
          {r.size && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {r.size}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: "Jumlah",
      dataIndex: "quantity",
      align: "right",
      width: 150,
      render: (v: number, r: OutboundLine) => (
        <Tag
          color="blue"
          className="font-mono-num"
          style={{
            fontSize: 13,
            fontWeight: 600,
            padding: "2px 10px",
            borderRadius: 6,
            margin: 0,
          }}
        >
          {formatNumber(v)} {r.unit}
        </Tag>
      ),
    },
    {
      title: "",
      align: "center",
      width: 56,
      render: (_: unknown, r: OutboundLine) => (
        <Button
          type="text"
          danger
          aria-label={`Hapus ${r.itemName}`}
          icon={<CloseCircleOutlined />}
          onClick={() => setLines((p) => p.filter((x) => x.itemId !== r.itemId))}
        />
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", paddingBottom: 40 }}>
      <SetupWizard
        open={wizardOpen}
        step={wizardStep}
        title={wizardMeta.title}
        placeholder={wizardMeta.placeholder}
        options={wizardOptions}
        onSelect={handleWizardSelect}
        onBack={handleWizardBack}
        onClose={() => {
          if (!personName || !workplaceName) navigate("/dashboard");
          else setWizardOpen(false);
        }}
      />

      {/* 1. Header Bar */}
      <div
        style={{
          marginBottom: 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 14,
        }}
      >
        <Space align="center" size={10}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/dashboard")}
            type="text"
            size="large"
            aria-label="Kembali ke Dashboard"
            style={{ borderRadius: 10 }}
          />
          <div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.25 }}>
              Pengeluaran Barang
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Pilih tanggal, cari barang yang diambil, dan tentukan jumlahnya
            </Text>
          </div>
        </Space>

        {/* Status Toggle Pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 16px",
            borderRadius: 999,
            background: token.colorBgContainer,
            border: `1px solid ${token.colorBorderSecondary}`,
            boxShadow: token.boxShadowTertiary,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: isBreakdown ? token.colorInfo : token.colorWarning,
              display: "inline-block",
            }}
          />
          <Text style={{ fontSize: 13, color: token.colorTextSecondary }}>
            Status:{" "}
            <strong style={{ color: token.colorText }}>
              {isBreakdown ? "Breakdown" : "Non Breakdown"}
            </strong>
          </Text>
          <Switch
            size="small"
            checked={isBreakdown}
            onChange={setIsBreakdown}
            aria-label="Toggle status Breakdown"
          />
        </div>
      </div>

      {/* 2. Context / Session Info Card */}
      <div
        style={{
          ...surfaceStyle,
          marginBottom: 16,
          padding: "16px 20px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        {/* Left Pills: Pekerja, Pekerjaan, Lokasi */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            flex: "1 1 320px",
          }}
        >
          <Space size={10} wrap>
            <Tag
              icon={<UserOutlined />}
              color="blue"
              style={{
                margin: 0,
                padding: "5px 12px",
                borderRadius: 10,
                fontSize: 13,
                lineHeight: "20px",
              }}
            >
              Pekerja: <strong>{personName || "-"}</strong>
            </Tag>
            <Tag
              icon={<SettingOutlined />}
              color="gold"
              style={{
                margin: 0,
                padding: "5px 12px",
                borderRadius: 10,
                fontSize: 13,
                lineHeight: "20px",
              }}
            >
              Pekerjaan: <strong>{jobName || "-"}</strong>
            </Tag>
          </Space>
          <div>
            <Tag
              icon={<EnvironmentOutlined />}
              color="green"
              style={{
                margin: 0,
                padding: "5px 12px",
                borderRadius: 10,
                fontSize: 13,
                lineHeight: "20px",
              }}
            >
              Lokasi: <strong>{workplaceName || "-"}</strong>
            </Tag>
          </div>
        </div>

        {/* Right Controls: Tanggal, Hari Ini / Kemarin, Ubah Pekerjaan & Lokasi */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 10,
          }}
        >
          <Space size={8} wrap>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "2px 10px 2px 12px",
                borderRadius: 10,
                background: token.colorFillAlter,
                border: `1px solid ${token.colorBorderSecondary}`,
              }}
            >
              <CalendarOutlined style={{ color: token.colorTextTertiary }} />
              <Text type="secondary" style={{ fontSize: 13 }}>
                Tanggal:
              </Text>
              <DatePicker
                value={selectedDate}
                onChange={(d) => {
                  if (d) setSelectedDate(d);
                }}
                format="DD/MM/YYYY"
                allowClear={false}
                variant="borderless"
                aria-label="Tanggal Pengeluaran"
                style={{
                  width: 122,
                  padding: "2px 0",
                  fontWeight: 600,
                }}
              />
            </div>

            <div
              style={{
                display: "inline-flex",
                padding: 3,
                borderRadius: 10,
                background: token.colorFillAlter,
                border: `1px solid ${token.colorBorderSecondary}`,
                gap: 4,
              }}
            >
              <Button
                size="small"
                type={isToday ? "primary" : "text"}
                onClick={() => setSelectedDate(dayjs())}
                style={{
                  borderRadius: 7,
                  fontWeight: isToday ? 600 : 400,
                }}
              >
                Hari Ini
              </Button>
              <Button
                size="small"
                type={isYesterday ? "primary" : "text"}
                onClick={() => setSelectedDate(dayjs().subtract(1, "day"))}
                style={{
                  borderRadius: 7,
                  fontWeight: isYesterday ? 600 : 400,
                }}
              >
                Kemarin
              </Button>
            </div>
          </Space>

          <Button
            icon={<EditOutlined />}
            onClick={handleOpenEditSession}
            style={{
              borderRadius: 10,
              fontWeight: 500,
            }}
          >
            Ubah Pekerjaan &amp; Lokasi
          </Button>
        </div>
      </div>

      {/* 3. Search / Quantity Card */}
      <div
        style={{
          ...surfaceStyle,
          marginBottom: 16,
          padding: phase === "search" ? "14px 18px" : "20px",
        }}
      >
        {phase === "search" && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <SearchOutlined
              style={{ fontSize: 16, color: token.colorTextTertiary, flexShrink: 0 }}
            />
            <Select<number>
              showSearch
              autoFocus
              ref={searchRef as never}
              size="large"
              variant="borderless"
              style={{ flex: 1 }}
              placeholder="Ketik nama, ukuran, atau kode barang... (tekan '/' untuk fokus)"
              aria-label="Cari barang pengeluaran"
              filterOption={false}
              value={undefined}
              loading={isLoadingProducts}
              onSearch={setKeyword}
              onChange={handleProductSelect}
              options={products.map((p) => ({
                value: p.id,
                label: (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Space size={6} wrap>
                      <Text strong>{p.name}</Text>
                      {p.size && (
                        <Tag style={{ margin: 0, borderRadius: 5, fontSize: 11 }}>
                          {p.size}
                        </Tag>
                      )}
                      {p.specification && (
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {p.specification}
                        </Text>
                      )}
                    </Space>
                    <Tag
                      color={p.stock > 0 ? "blue" : "red"}
                      className="font-mono-num"
                      style={{ margin: 0, borderRadius: 6 }}
                    >
                      {formatNumber(p.stock)} {p.unit}
                    </Tag>
                  </div>
                ),
              }))}
              notFoundContent={
                isLoadingProducts ? "Mencari data..." : "Barang tidak ditemukan"
              }
            />
            <span style={kbdStyle} aria-hidden="true">
              /
            </span>
          </div>
        )}

        {phase === "quantity" && activeItem && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Text strong style={{ fontSize: 16 }}>
                {activeItem.name}{" "}
                {activeItem.size ? `(${activeItem.size})` : ""}
              </Text>
              <Tag color="blue" className="font-mono-num" style={{ margin: 0 }}>
                Sisa Stok: {formatNumber(activeItem.stock)} {activeItem.unit}
              </Tag>
            </div>
            <Space.Compact style={{ width: "100%" }}>
              <Button
                size="large"
                onClick={() => setActiveQty((q) => Math.max(1, q - 1))}
                style={{ width: 64, height: 48 }}
              >
                −
              </Button>
              <InputNumber
                ref={qtyRef as never}
                value={activeQty}
                onChange={(val) => setActiveQty(Number(val) || 1)}
                size="large"
                min={1}
                max={activeItem.stock}
                controls={false}
                onPressEnter={(e) => {
                  e.preventDefault();
                  confirmQuantity();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setActiveItem(null);
                  if (e.key === "ArrowUp")
                    setActiveQty((q) => Math.min(activeItem.stock, q + 1));
                  if (e.key === "ArrowDown")
                    setActiveQty((q) => Math.max(1, q - 1));
                }}
                style={{
                  flex: 1,
                  textAlign: "center",
                  fontSize: 20,
                  fontWeight: 600,
                  height: 48,
                }}
              />
              <Button
                size="large"
                onClick={() =>
                  setActiveQty((q) => Math.min(activeItem.stock, q + 1))
                }
                style={{ width: 64, height: 48 }}
              >
                +
              </Button>
            </Space.Compact>
            <div
              style={{
                marginTop: 14,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <Space size={6}>
                <span style={kbdStyle}>Enter</span>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  tambah
                </Text>
                <span style={kbdStyle}>Esc</span>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  batal
                </Text>
              </Space>
              <Space>
                <Button onClick={() => setActiveItem(null)}>Batal</Button>
                <Button type="primary" onClick={confirmQuantity}>
                  Tambah
                </Button>
              </Space>
            </div>
          </div>
        )}
      </div>

      {/* 4. Daftar Pengeluaran Card */}
      <div style={{ ...surfaceStyle, overflow: "hidden" }}>
        <div
          style={{
            padding: "16px 20px",
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <Space size={10}>
            <InboxOutlined style={{ fontSize: 18, color: token.colorWarning }} />
            <Text strong style={{ fontSize: 15 }}>
              Daftar Pengeluaran
            </Text>
            <Tag
              style={{
                margin: 0,
                borderRadius: 999,
                padding: "1px 10px",
                fontSize: 12,
                background: token.colorFillTertiary,
                borderColor: token.colorBorderSecondary,
                color: token.colorTextSecondary,
              }}
            >
              {lines.length} jenis
            </Tag>
          </Space>

          <Button
            type={lines.length > 0 ? "primary" : "default"}
            icon={<CheckCircleOutlined />}
            disabled={lines.length === 0}
            loading={isSubmitting}
            onClick={handleFinish}
            style={{
              borderRadius: 10,
              height: 38,
              padding: "0 16px",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>Simpan</span>
            <span
              style={{
                ...kbdStyle,
                background:
                  lines.length > 0 ? "rgba(255,255,255,0.18)" : token.colorFillTertiary,
                color: lines.length > 0 ? "#ffffff" : token.colorTextTertiary,
                borderColor:
                  lines.length > 0 ? "rgba(255,255,255,0.28)" : token.colorBorderSecondary,
              }}
            >
              Ctrl+Enter
            </span>
          </Button>
        </div>

        {lines.length === 0 ? (
          <div style={{ padding: "56px 24px", textAlign: "center" }}>
            <Empty
              description={
                <Space direction="vertical" size={4}>
                  <Text strong style={{ fontSize: 15 }}>
                    Belum ada barang di daftar
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Cari nama atau kode barang pada kolom di atas, atau tekan
                    tombol <span style={kbdStyle}>/</span> untuk mulai memilih.
                  </Text>
                </Space>
              }
            />
          </div>
        ) : (
          <Table<OutboundLine>
            dataSource={lines}
            rowKey="itemId"
            pagination={false}
            size="middle"
            columns={columns}
          />
        )}
      </div>
    </div>
  );
};

export default EntryPage;
