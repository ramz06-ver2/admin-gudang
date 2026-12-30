// src/features/spb/spb-monitoring/components/MonitoringSPBToolbar.tsx
import { Segmented, Select, Space, Typography, theme } from "antd";
import { SmartSearchInput } from "../../../../shared/components/SmartSearchInput";
import type { SmartSuggestionItem } from "../../../../shared/lib/smartSearch";
import { RESTRICTED_FILTER_LABEL } from "../accessRules";
import type { FilterType, SearchMode, SortBy } from "../types";

const { Text } = Typography;

export interface MonitoringSPBToolbarProps {
  searchMode: SearchMode;
  onSearchModeChange: (mode: SearchMode) => void;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  suggestions?: SmartSuggestionItem[];
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  sortBy: SortBy;
  onSortByChange: (sortBy: SortBy) => void;
  canViewRestricted: boolean;
  filteredCount?: number;
  totalCount?: number;
}

export const MonitoringSPBToolbar = ({
  searchMode,
  onSearchModeChange,
  searchTerm,
  onSearchTermChange,
  suggestions = [],
  filter,
  onFilterChange,
  sortBy,
  onSortByChange,
  canViewRestricted,
  filteredCount,
  totalCount,
}: MonitoringSPBToolbarProps) => {
  const { token } = theme.useToken();

  const filterOptions: FilterType[] = [
    "Semua",
    ...(canViewRestricted ? [RESTRICTED_FILTER_LABEL as FilterType] : []),
    "Belum di PO",
    "Sudah di PO",
    "Datang",
    "Selesai",
  ];

  return (
    <div
      className="spb-toolbar-shell"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        marginBottom: 20,
        padding: "14px 16px",
        borderRadius: 14,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Space.Compact style={{ flex: "1 1 300px", maxWidth: 480 }}>
          <Select<SearchMode>
            value={searchMode}
            onChange={onSearchModeChange}
            style={{ width: 135 }}
            aria-label="Mode Pencarian"
          >
            <Select.Option value="no">No / Judul</Select.Option>
            <Select.Option value="barang">Nama Barang</Select.Option>
          </Select>
          <SmartSearchInput
            value={searchTerm}
            onChange={onSearchTermChange}
            suggestions={suggestions}
            placeholder={
              searchMode === "no"
                ? "Cari No SPB/PO/SJ..."
                : "Cari Nama Barang, ukuran, merk..."
            }
            ariaLabel={
              searchMode === "no"
                ? "Cari No SPB PO SJ"
                : "Cari Nama Barang Monitoring SPB"
            }
            style={{ flex: 1, minWidth: 180 }}
            popupMatchSelectWidth={380}
          />
        </Space.Compact>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          {typeof filteredCount === "number" &&
            typeof totalCount === "number" && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                Menampilkan{" "}
                <strong style={{ color: token.colorText }}>{filteredCount}</strong>{" "}
                dari {totalCount}
              </Text>
            )}
          <Select<SortBy>
            value={sortBy}
            onChange={onSortByChange}
            style={{ width: 165 }}
            aria-label="Urutan Data"
            options={[
              { value: "status", label: "Urut: Status" },
              { value: "number", label: "Urut: Nomor" },
              { value: "oldest", label: "Urut: Paling Lama" },
              { value: "newest", label: "Urut: Paling Baru" },
            ]}
          />
        </div>
      </div>

      <div style={{ overflowX: "auto", paddingBottom: 2 }}>
        <Segmented<FilterType>
          size="middle"
          options={filterOptions}
          value={filter}
          onChange={onFilterChange}
          style={{ padding: 3, fontWeight: 500 }}
        />
      </div>
    </div>
  );
};
