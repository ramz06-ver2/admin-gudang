import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Drawer,
  Empty,
  Input,
  Progress,
  Select,
  Slider,
  Space,
  Tabs,
  Tag,
  Typography,
  theme,
} from "antd";
import {
  CheckCircleOutlined,
  EditOutlined,
  RiseOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { formatRupiah } from "../../../shared/lib/format";
import type { BuildingZone } from "../types";
import {
  computeBubbleRadius,
  filterWorkItems,
  getZoneStatus,
} from "../utils/workProgressCalculations";

const { Text } = Typography;

interface ZoneDetailDrawerProps {
  zone: BuildingZone | null;
  open: boolean;
  onClose: () => void;
  onUpdateProgress: (zoneKey: string, nextProgress: number) => void;
  onUpdateDivisionProgress: (
    zoneKey: string,
    divisionName: string,
    nextProgress: number,
  ) => void;
  onRenameZone: (zoneKey: string, nextName: string) => void;
  onBoostProgress: (zoneKey: string, delta?: number) => void;
  onCompleteZone: (zoneKey: string) => void;
}

const MAX_RENDERED_ITEMS = 80;

export const ZoneDetailDrawer = ({
  zone,
  open,
  onClose,
  onUpdateProgress,
  onUpdateDivisionProgress,
  onRenameZone,
  onBoostProgress,
  onCompleteZone,
}: ZoneDetailDrawerProps) => {
  const { token } = theme.useToken();
  const [nameInput, setNameInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [divisionFilter, setDivisionFilter] = useState<string | null>(null);
  const [floorFilter, setFloorFilter] = useState<string | null>(null);

  useEffect(() => {
    if (zone) {
      setNameInput(zone.name);
      setSearchQuery("");
      setDivisionFilter(null);
      setFloorFilter(null);
    }
  }, [zone?.key]);

  useEffect(() => {
    if (zone && zone.name !== nameInput) {
      setNameInput(zone.name);
    }
  }, [zone?.name]);

  const divisionOptions = useMemo(
    () =>
      (zone?.divisions ?? []).map((div) => ({
        label: `${div.name} (${div.itemCount})`,
        value: div.name,
      })),
    [zone?.divisions],
  );

  const floorOptions = useMemo(() => {
    if (!zone) return [];
    const floors = Array.from(
      new Set(zone.items.map((it) => it.lantai).filter(Boolean) as string[]),
    ).sort();
    return floors.map((floor) => ({ label: floor, value: floor }));
  }, [zone]);

  const filteredItems = useMemo(() => {
    if (!zone) return [];
    return filterWorkItems(zone.items, searchQuery, divisionFilter, floorFilter);
  }, [zone, searchQuery, divisionFilter, floorFilter]);

  if (!zone) {
    return (
      <Drawer open={false} onClose={onClose} width={440} destroyOnClose />
    );
  }

  const status = getZoneStatus(zone.progress);
  const previewDiameter = computeBubbleRadius(zone.progress, 1200, 700) * 2;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={440}
      destroyOnClose={false}
      title={
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Space size={8} wrap>
            <Tag
              style={{
                margin: 0,
                fontWeight: 700,
                fontSize: 10,
                borderColor: zone.theme.border,
                color: zone.theme.accent,
                background: zone.theme.bg,
              }}
            >
              ZONA #{zone.order}
            </Tag>
            <Text type="secondary" className="font-mono-num" style={{ fontSize: 12 }}>
              {zone.itemCount} Item BQ
            </Text>
          </Space>
          <Input
            aria-label="Nama Zona"
            data-testid="drawer-zone-name-input"
            variant="borderless"
            value={nameInput}
            suffix={<EditOutlined style={{ color: token.colorTextQuaternary }} />}
            style={{
              padding: "2px 0",
              fontSize: 18,
              fontWeight: 700,
            }}
            onChange={(e) => {
              const next = e.target.value;
              setNameInput(next);
              onRenameZone(zone.key, next);
            }}
          />
        </div>
      }
      footer={
        <div style={{ display: "flex", gap: 8 }}>
          <Button
            type="primary"
            ghost
            block
            icon={<RiseOutlined />}
            data-testid="btn-boost-progress"
            onClick={() => onBoostProgress(zone.key, 10)}
          >
            +10% Progress
          </Button>
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            data-testid="btn-complete-zone"
            style={{
              background: "#10b981",
              borderColor: "#10b981",
            }}
            onClick={() => onCompleteZone(zone.key)}
          >
            Set 100%
          </Button>
        </div>
      }
    >
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        {/* Percentage Summary Card */}
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: token.colorFillAlter,
            border: `1px solid ${token.colorBorderSecondary}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div>
            <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
              Capaian Progress Saat Ini
            </Text>
            <div
              data-testid="drawer-progress-percent"
              className="font-mono-num"
              style={{
                fontSize: 36,
                fontWeight: 800,
                lineHeight: 1.15,
                color: token.colorText,
              }}
            >
              {zone.progress}%
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <Tag color={status.tagColor} style={{ marginRight: 0, marginBottom: 6 }}>
              {status.label}
            </Tag>
            <div
              className="font-mono-num"
              style={{ fontSize: 11, color: token.colorTextSecondary }}
            >
              Diameter: {previewDiameter}px
            </div>
            <div
              className="font-mono-num"
              style={{ fontSize: 11, color: zone.theme.accent, fontWeight: 600 }}
            >
              {formatRupiah(zone.realizedValue)}
            </div>
          </div>
        </div>

        {/* Budget Breakdown Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
          }}
        >
          <div
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              background: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 11, display: "block" }}>
              Total Nilai BQ
            </Text>
            <Text strong className="font-mono-num" style={{ fontSize: 13 }}>
              {formatRupiah(zone.totalBudget)}
            </Text>
          </div>
          <div
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              background: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 11, display: "block" }}>
              Sisa Nilai Pekerjaan
            </Text>
            <Text strong className="font-mono-num" style={{ fontSize: 13 }}>
              {formatRupiah(Math.max(0, zone.totalBudget - zone.realizedValue))}
            </Text>
          </div>
        </div>

        {/* Manual Progress Slider */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 4,
              fontSize: 12,
            }}
          >
            <Text strong>Ubah Progress Zona</Text>
            <Text type="secondary">Geser untuk ubah ukuran</Text>
          </div>
          <Slider
            min={0}
            max={100}
            value={zone.progress}
            onChange={(val) => onUpdateProgress(zone.key, val)}
            tooltip={{ formatter: (val) => `${val ?? 0}%` }}
          />
          <div
            className="font-mono-num"
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 10,
              color: token.colorTextSecondary,
              marginTop: -4,
            }}
          >
            <span>0% (Kecil)</span>
            <span>50%</span>
            <span>100% (Maksimal)</span>
          </div>
        </div>

        {/* Tabs: Division Breakdown vs Real BQ Items */}
        <Tabs
          size="small"
          items={[
            {
              key: "divisions",
              label: `Bagian Pekerjaan (${zone.divisions.length})`,
              children:
                zone.divisions.length === 0 ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="Belum ada data bagian pekerjaan di database"
                  />
                ) : (
                  <Space direction="vertical" size={10} style={{ width: "100%" }}>
                    {zone.divisions.map((div) => (
                      <div
                        key={div.name}
                        style={{
                          padding: "10px 12px",
                          borderRadius: 10,
                          background: token.colorFillAlter,
                          border: `1px solid ${token.colorBorderSecondary}`,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 8,
                            marginBottom: 4,
                          }}
                        >
                          <Text strong style={{ fontSize: 12 }} ellipsis>
                            {div.name}
                          </Text>
                          <Text
                            strong
                            className="font-mono-num"
                            style={{ fontSize: 12, color: zone.theme.accent }}
                          >
                            {div.progress}%
                          </Text>
                        </div>
                        <Progress
                          percent={div.progress}
                          showInfo={false}
                          strokeColor={zone.theme.accent}
                          size="small"
                        />
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 11,
                            color: token.colorTextSecondary,
                            marginTop: 4,
                          }}
                        >
                          <span>{div.itemCount} item</span>
                          <span className="font-mono-num">
                            {formatRupiah(div.totalBudget)}
                          </span>
                        </div>
                        <Slider
                          min={0}
                          max={100}
                          value={div.progress}
                          aria-label={`Progress ${div.name}`}
                          style={{ margin: "6px 0 0" }}
                          onChange={(val) =>
                            onUpdateDivisionProgress(zone.key, div.name, val)
                          }
                        />
                      </div>
                    ))}
                  </Space>
                ),
            },
            {
              key: "items",
              label: `Daftar Item BQ (${zone.itemCount})`,
              children: (
                <Space direction="vertical" size={10} style={{ width: "100%" }}>
                  <Input
                    allowClear
                    size="small"
                    prefix={<SearchOutlined />}
                    placeholder="Cari nama pekerjaan, kode, atau keterangan..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <Select
                      allowClear
                      size="small"
                      placeholder="Filter Bagian"
                      value={divisionFilter}
                      onChange={(val) => setDivisionFilter(val ?? null)}
                      options={divisionOptions}
                    />
                    <Select
                      allowClear
                      size="small"
                      placeholder="Filter Lantai"
                      value={floorFilter}
                      onChange={(val) => setFloorFilter(val ?? null)}
                      options={floorOptions}
                      disabled={floorOptions.length === 0}
                    />
                  </div>
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Menampilkan {Math.min(filteredItems.length, MAX_RENDERED_ITEMS)} dari{" "}
                    {filteredItems.length} item
                  </Text>
                  {filteredItems.length === 0 ? (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description="Tidak ada item pekerjaan yang cocok"
                    />
                  ) : (
                    <div
                      style={{
                        maxHeight: 340,
                        overflowY: "auto",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        paddingRight: 2,
                      }}
                    >
                      {filteredItems.slice(0, MAX_RENDERED_ITEMS).map((item) => (
                        <div
                          key={item.id}
                          style={{
                            padding: "8px 10px",
                            borderRadius: 8,
                            background: token.colorFillAlter,
                            border: `1px solid ${token.colorBorderSecondary}`,
                            fontSize: 12,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: 8,
                            }}
                          >
                            <Text strong style={{ fontSize: 12 }}>
                              {item.nama_pekerjaan}
                            </Text>
                            <Text
                              strong
                              className="font-mono-num"
                              style={{
                                fontSize: 11,
                                color: zone.theme.accent,
                                flexShrink: 0,
                              }}
                            >
                              {formatRupiah(item.total)}
                            </Text>
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              color: token.colorTextSecondary,
                              marginTop: 2,
                            }}
                          >
                            {item.jenis_pekerjaan}
                            {item.lantai ? ` · ${item.lantai}` : ""}
                            {item.kode ? ` · Kode: ${item.kode}` : ""}
                          </div>
                          <div
                            className="font-mono-num"
                            style={{
                              fontSize: 11,
                              color: token.colorTextSecondary,
                              marginTop: 2,
                            }}
                          >
                            {item.qty} {item.satuan} × {formatRupiah(item.harga_satuan)}
                          </div>
                          {item.keterangan && (
                            <Text
                              type="secondary"
                              style={{ fontSize: 11, display: "block", marginTop: 2 }}
                            >
                              Ket: {item.keterangan}
                            </Text>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </Space>
    </Drawer>
  );
};
