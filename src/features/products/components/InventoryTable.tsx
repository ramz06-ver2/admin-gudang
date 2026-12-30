// src/features/products/components/InventoryTable.tsx
import { useEffect, useMemo, useState } from "react";
import {
  Table,
  Typography,
  Tag,
  Space,
  Card,
  Input,
  Grid,
  Button,
  Modal,
  Select,
  Segmented,
  Tooltip,
  message,
  theme,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { formatNumber } from "../../../shared/lib/format";
import {
  SendOutlined,
  UserOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TagOutlined,
} from "@ant-design/icons";
import type {
  Product,
  StockExit,
  StockExitItem,
  UserRole,
} from "../../../shared/types";
import { getStoredUser } from "../../../app/providers/authProvider";
import { canManageBarang } from "../../../app/providers/accessControlProvider";
import { createBarang, updateBarang, deleteBarang } from "../api";
import { reportErrorToServer } from "../../../shared/lib/httpError";
import {
  buildSmartSuggestions,
  composeSmartSearchValue,
  matchesSmartQuery,
} from "../../../shared/lib/smartSearch";
import { SmartSearchInput } from "../../../shared/components/SmartSearchInput";

const { Text } = Typography;

type StockFilter = "all" | "available" | "empty";

interface OutboundRow extends StockExitItem {
  transactionId: number;
  time: string;
  date: string;
  person: string;
  destination: string | null;
}

type InventoryTableProps =
  | {
      type: "stock";
      dataSource: Product[];
      loading?: boolean;
      defaultCategory?: string;
      role?: UserRole;
      onRefetch?: () => void;
    }
  | {
      type: "outbound";
      dataSource: StockExit[];
      loading?: boolean;
      role?: UserRole;
    };

export const InventoryTable = (props: InventoryTableProps) => {
  const { type, loading } = props;
  const { token } = theme.useToken();
  const [searchText, setSearchText] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");

  // Deteksi role (superuser & admin bisa melakukan CRUD barang, user/unlogin hanya baca)
  const storedUser = getStoredUser();
  const effectiveRole: UserRole = props.role ?? storedUser?.role ?? "user";
  const isCrudAllowed = type === "stock" && canManageBarang(effectiveRole);

  // State lokal agar perubahan CRUD langsung tercermin di UI & test
  const [localProducts, setLocalProducts] = useState<Product[]>(
    type === "stock" ? props.dataSource : [],
  );

  useEffect(() => {
    if (type === "stock") {
      setLocalProducts(props.dataSource);
    }
  }, [type, props.dataSource]);

  // Modal Tambah / Edit Barang
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Product | null>(null);
  const [deletingItem, setDeletingItem] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // State form input
  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");
  const [formSize, setFormSize] = useState("");
  const [formSpec, setFormSpec] = useState("");
  const [formCategory, setFormCategory] = useState(
    type === "stock" ? (props.defaultCategory ?? "Material") : "Material",
  );
  const [formUnit, setFormUnit] = useState("pcs");
  const [formStock, setFormStock] = useState<string>("0");

  const openCreateModal = () => {
    setEditingItem(null);
    setFormCode("");
    setFormName("");
    setFormSize("");
    setFormSpec("");
    setFormCategory(
      type === "stock" ? (props.defaultCategory ?? "Material") : "Material",
    );
    setFormUnit("pcs");
    setFormStock("0");
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingItem(product);
    setFormCode(product.code || "");
    setFormName(product.name || "");
    setFormSize(product.size || "");
    setFormSpec(product.specification || "");
    setFormCategory(product.category || "Material");
    setFormUnit(product.unit || "pcs");
    setFormStock(String(product.stock ?? 0));
    setModalOpen(true);
  };

  const handleSaveBarang = async () => {
    if (!formName.trim()) {
      message.error("Nama barang wajib diisi");
      return;
    }

    setSubmitting(true);
    try {
      if (editingItem) {
        const updated = await updateBarang(editingItem.id, {
          kode: formCode || editingItem.code,
          nama: formName,
          ukuran: formSize || null,
          spesifikasi: formSpec || null,
          kategori: formCategory,
          satuan: formUnit || "pcs",
          stok: Number(formStock || 0),
        });
        setLocalProducts((prev) =>
          prev.map((item) => (item.id === editingItem.id ? updated : item)),
        );
        message.success("Barang berhasil diperbarui");
      } else {
        const created = await createBarang({
          kode: formCode,
          nama: formName,
          ukuran: formSize || null,
          spesifikasi: formSpec || null,
          kategori: formCategory,
          satuan: formUnit || "pcs",
          stok: Number(formStock || 0),
        });
        setLocalProducts((prev) => [created, ...prev]);
        message.success("Barang baru berhasil ditambahkan");
      }
      setModalOpen(false);
      if (type === "stock") props.onRefetch?.();
    } catch (err) {
      reportErrorToServer(err, "InventoryTable.handleSaveBarang");
      message.error("Gagal menyimpan perubahan barang");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setSubmitting(true);
    try {
      await deleteBarang(deletingItem.id);
      setLocalProducts((prev) =>
        prev.filter((item) => item.id !== deletingItem.id),
      );
      message.success("Barang berhasil dihapus");
      setDeletingItem(null);
      if (type === "stock") props.onRefetch?.();
    } catch (err) {
      reportErrorToServer(err, "InventoryTable.handleConfirmDelete");
      message.error("Gagal menghapus barang");
    } finally {
      setSubmitting(false);
    }
  };

  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const [vh, setVh] = useState<number>(
    typeof window !== "undefined" ? window.innerHeight : 900,
  );
  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const scrollY = Math.max(300, vh - (isMobile ? 260 : 410));

  const allOutboundRows = useMemo<OutboundRow[]>(() => {
    if (type !== "outbound") return [];
    return props.dataSource.flatMap((exit) =>
      exit.items.map((item) => ({
        ...item,
        transactionId: exit.id,
        time: exit.time,
        date: exit.date,
        person: exit.person,
        destination: exit.destination,
      })),
    );
  }, [type, props.dataSource]);

  const stockData = useMemo(() => {
    if (type !== "stock") return [];
    return localProducts.filter((item) => {
      if (stockFilter === "available" && item.stock <= 0) return false;
      if (stockFilter === "empty" && item.stock > 0) return false;
      return matchesSmartQuery(
        [item.name, item.size, item.specification, item.code, item.category, item.unit],
        searchText,
      );
    });
  }, [type, localProducts, stockFilter, searchText]);

  const outboundData = useMemo(() => {
    if (type !== "outbound") return [];
    return allOutboundRows.filter((item) =>
      matchesSmartQuery(
        [item.itemName, item.size, item.person, item.destination, item.date, item.time],
        searchText,
      ),
    );
  }, [type, allOutboundRows, searchText]);

  const suggestions = useMemo(() => {
    if (type === "stock") {
      return buildSmartSuggestions<Product>({
        items: localProducts,
        query: searchText,
        getFields: (item) => [
          item.name,
          item.size,
          item.specification,
          item.code,
          item.category,
          item.unit,
        ],
        getValue: (item) =>
          composeSmartSearchValue(item.name, item.size, item.specification),
        getTitle: (item) => item.name,
        getSize: (item) => item.size,
        getSubtitle: (item) =>
          [item.specification, item.code].filter(Boolean).join(" · ") || null,
        getBadge: (item) => `${formatNumber(item.stock)} ${item.unit}`,
        getBadgeColor: (item) => (item.stock > 0 ? "blue" : "red"),
        getKey: (item) => String(item.id),
        limit: 12,
      });
    }

    return buildSmartSuggestions<OutboundRow>({
      items: allOutboundRows,
      query: searchText,
      getFields: (item) => [
        item.itemName,
        item.size,
        item.person,
        item.destination,
      ],
      getValue: (item) => composeSmartSearchValue(item.itemName, item.size),
      getTitle: (item) => item.itemName,
      getSize: (item) => item.size,
      getSubtitle: (item) =>
        [item.person, item.destination].filter(Boolean).join(" · ") || null,
      getBadge: (item) => `${formatNumber(item.quantity)} ${item.unit}`,
      getBadgeColor: () => "volcano",
      getKey: (item) => `${item.transactionId}-${item.itemId}`,
      limit: 12,
    });
  }, [type, localProducts, allOutboundRows, searchText]);

  const stockColumns: ColumnsType<Product> = [
    {
      dataIndex: "name",
      title: "Nama Item & Spesifikasi",
      ellipsis: true,
      render: (v: string, r: Product) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Text strong style={{ fontSize: isMobile ? 13 : 14 }}>
            {v}
          </Text>
          {(r.specification || r.code) && (
            <Space size={6} wrap>
              {r.code && (
                <Text
                  type="secondary"
                  className="font-mono-num"
                  style={{ fontSize: 11 }}
                >
                  <TagOutlined style={{ marginRight: 3, fontSize: 10 }} />
                  {r.code}
                </Text>
              )}
              {r.specification && (
                <Text type="secondary" style={{ fontSize: 11 }}>
                  · {r.specification}
                </Text>
              )}
            </Space>
          )}
        </div>
      ),
    },
    {
      dataIndex: "size",
      title: "Ukuran",
      width: isMobile ? 110 : 200,
      ellipsis: true,
      render: (v: string | null) =>
        v ? (
          <Tag
            style={{
              margin: 0,
              borderRadius: 6,
              background: token.colorFillTertiary,
              borderColor: token.colorBorderSecondary,
              color: token.colorText,
              fontWeight: 500,
            }}
          >
            {v}
          </Tag>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      dataIndex: "stock",
      title: "Stok",
      width: isMobile ? 105 : 155,
      align: "right",
      defaultSortOrder: "descend",
      sorter: (a, b) => a.stock - b.stock,
      render: (v: number, r: Product) => (
        <Tag
          color={v > 0 ? "blue" : "red"}
          className="font-mono-num"
          style={{
            fontSize: isMobile ? 11 : 12,
            fontWeight: 600,
            padding: "2px 9px",
            borderRadius: 7,
            margin: 0,
          }}
        >
          {formatNumber(v)} {r.unit}
        </Tag>
      ),
    },
    ...(isCrudAllowed
      ? [
          {
            title: "Aksi",
            key: "actions",
            width: isMobile ? 120 : 165,
            align: "center" as const,
            render: (_: unknown, r: Product) => (
              <Space size={6}>
                <Tooltip title="Edit barang">
                  <Button
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => openEditModal(r)}
                    aria-label={`Edit ${r.name}`}
                    style={{ borderRadius: 7 }}
                  >
                    Edit
                  </Button>
                </Tooltip>
                <Tooltip title="Hapus barang">
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => setDeletingItem(r)}
                    aria-label={`Hapus ${r.name}`}
                    style={{ borderRadius: 7 }}
                  >
                    Hapus
                  </Button>
                </Tooltip>
              </Space>
            ),
          },
        ]
      : []),
  ];

  const outboundColumns: ColumnsType<OutboundRow> = [
    {
      title: "Waktu",
      dataIndex: "time",
      width: isMobile ? 80 : 115,
      render: (v: string, r: OutboundRow) => (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Text
            strong
            className="font-mono-num"
            style={{ color: token.colorPrimary, fontSize: isMobile ? 12 : 13 }}
          >
            {v}
          </Text>
          {r.date && (
            <Text type="secondary" style={{ fontSize: 11 }}>
              {r.date}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: "Nama Item",
      dataIndex: "itemName",
      ellipsis: true,
      render: (v: string, r: OutboundRow) => (
        <Space direction="vertical" size={2}>
          <Text strong style={{ fontSize: isMobile ? 13 : 14 }}>
            {v}
          </Text>
          {r.size && (
            <Tag
              style={{
                margin: 0,
                fontSize: 11,
                borderRadius: 5,
                background: token.colorFillTertiary,
                borderColor: token.colorBorderSecondary,
                color: token.colorTextSecondary,
              }}
            >
              {r.size}
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: "Jumlah",
      dataIndex: "quantity",
      width: isMobile ? 90 : 140,
      align: "right",
      render: (v: number, r: OutboundRow) => (
        <Tag
          color="volcano"
          className="font-mono-num"
          style={{
            margin: 0,
            borderRadius: 7,
            fontWeight: 600,
            fontSize: isMobile ? 11 : 12,
            padding: "2px 8px",
          }}
        >
          {formatNumber(v)} {r.unit}
        </Tag>
      ),
    },
    {
      title: "Lokasi",
      dataIndex: "destination",
      width: isMobile ? 120 : 200,
      ellipsis: true,
      render: (v: string | null) =>
        v ? (
          <Tag
            icon={<SendOutlined />}
            color="cyan"
            style={{ fontSize: isMobile ? 11 : 12, margin: 0, borderRadius: 6 }}
          >
            {v}
          </Tag>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: "PIC",
      dataIndex: "person",
      width: isMobile ? 115 : 180,
      ellipsis: true,
      render: (v: string) => (
        <Text
          type="secondary"
          style={{ fontSize: isMobile ? 12 : 13, color: token.colorTextSecondary }}
        >
          <UserOutlined style={{ marginRight: 5 }} />
          {v}
        </Text>
      ),
    },
  ];

  const scrollConfig = isMobile
    ? { x: "max-content" as const, y: scrollY }
    : { x: 760, y: scrollY };

  const paginationConfig = {
    pageSize: 20,
    size: "small" as const,
    showSizeChanger: !isMobile,
    showTotal: (total: number) => `Total ${formatNumber(total)} item`,
    simple: isMobile,
  };

  const activeCount = type === "stock" ? stockData.length : outboundData.length;
  const totalCount =
    type === "stock" ? localProducts.length : allOutboundRows.length;

  return (
    <Card
      variant="borderless"
      style={{
        borderRadius: 12,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        overflow: "hidden",
      }}
      styles={{ body: { padding: 0 } }}
    >
      {/* Toolbar Pencarian Pintar & Filter */}
      <div
        style={{
          padding: isMobile ? "12px" : "14px 18px",
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
          background: token.colorFillAlter,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flex: "1 1 280px",
            flexWrap: "wrap",
          }}
        >
          <SmartSearchInput
            value={searchText}
            onChange={setSearchText}
            suggestions={suggestions}
            placeholder={
              type === "stock"
                ? 'Cari barang, ukuran, tipe (cth: "pipa bs 6", "pipa conduit andaru")...'
                : "Cari barang, ukuran, PIC, atau lokasi..."
            }
            size={isMobile ? "middle" : "large"}
            style={{ width: isMobile ? "100%" : 420, maxWidth: "100%" }}
            popupMatchSelectWidth={isMobile ? true : 420}
            ariaLabel={
              type === "stock" ? "Cari Barang Inventory" : "Cari Pengeluaran"
            }
          />

          {type === "stock" && (
            <Segmented<StockFilter>
              size="middle"
              value={stockFilter}
              onChange={setStockFilter}
              options={[
                { label: "Semua", value: "all" },
                { label: "Tersedia", value: "available" },
                { label: "Kosong", value: "empty" },
              ]}
            />
          )}
        </div>

        <Space size={10} wrap>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Menampilkan{" "}
            <strong style={{ color: token.colorText }}>
              {formatNumber(activeCount)}
            </strong>{" "}
            dari {formatNumber(totalCount)}
          </Text>

          {isCrudAllowed && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreateModal}
              style={{ borderRadius: 9, fontWeight: 500 }}
            >
              Tambah Barang
            </Button>
          )}
        </Space>
      </div>

      {type === "stock" ? (
        <Table<Product>
          dataSource={stockData}
          rowKey="id"
          loading={loading}
          size={isMobile ? "small" : "middle"}
          pagination={paginationConfig}
          scroll={scrollConfig}
          sticky
          columns={stockColumns}
          rowClassName={(_, i) =>
            i % 2 === 0 ? "table-row-light" : "table-row-dark"
          }
        />
      ) : (
        <Table<OutboundRow>
          dataSource={outboundData}
          rowKey={(r) => `${r.transactionId}-${r.itemId}`}
          loading={loading}
          size={isMobile ? "small" : "middle"}
          pagination={paginationConfig}
          scroll={scrollConfig}
          sticky
          columns={outboundColumns}
          rowClassName={(_, i) =>
            i % 2 === 0 ? "table-row-light" : "table-row-dark"
          }
        />
      )}

      {/* Modal Tambah / Edit Barang */}
      <Modal
        title={editingItem ? "Edit Barang" : "Tambah Barang"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSaveBarang}
        okText="Simpan Barang"
        cancelText="Batal"
        confirmLoading={submitting}
        destroyOnHidden
      >
        <Space direction="vertical" style={{ width: "100%" }} size={12}>
          <div>
            <Text strong>Kode Barang</Text>
            <Input
              placeholder="Contoh: BRG-001 (opsional)"
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
              aria-label="Kode Barang"
            />
          </div>
          <div>
            <Text strong>Nama Barang *</Text>
            <Input
              placeholder="Masukkan nama barang"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              aria-label="Nama Barang"
            />
          </div>
          <div>
            <Text strong>Ukuran</Text>
            <Input
              placeholder="Contoh: 10mm / 6&quot;"
              value={formSize}
              onChange={(e) => setFormSize(e.target.value)}
              aria-label="Ukuran Barang"
            />
          </div>
          <div>
            <Text strong>Spesifikasi</Text>
            <Input
              placeholder="Spesifikasi teknis / merk (opsional)"
              value={formSpec}
              onChange={(e) => setFormSpec(e.target.value)}
              aria-label="Spesifikasi Barang"
            />
          </div>
          <div>
            <Text strong>Kategori</Text>
            <Select
              style={{ width: "100%" }}
              value={formCategory}
              onChange={setFormCategory}
              aria-label="Kategori Barang"
              options={[
                { value: "Material", label: "Material" },
                { value: "Alat Bantu", label: "Alat Bantu" },
              ]}
            />
          </div>
          <div>
            <Text strong>Satuan</Text>
            <Input
              placeholder="pcs / unit / btg / roll"
              value={formUnit}
              onChange={(e) => setFormUnit(e.target.value)}
              aria-label="Satuan Barang"
            />
          </div>
          <div>
            <Text strong>Stok</Text>
            <Input
              type="number"
              placeholder="0"
              value={formStock}
              onChange={(e) => setFormStock(e.target.value)}
              aria-label="Stok Barang"
            />
          </div>
        </Space>
      </Modal>

      {/* Modal Konfirmasi Hapus Barang */}
      <Modal
        title="Hapus Barang"
        open={!!deletingItem}
        onCancel={() => setDeletingItem(null)}
        onOk={handleConfirmDelete}
        okText="Ya, Hapus"
        okButtonProps={{ danger: true }}
        cancelText="Batal"
        confirmLoading={submitting}
        destroyOnHidden
      >
        <Text>
          Apakah Anda yakin ingin menghapus barang{" "}
          <Text strong>{deletingItem?.name}</Text>?
        </Text>
      </Modal>
    </Card>
  );
};
