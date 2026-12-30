// src/features/spb/spb-monitoring/pages/MonitoringSPBPage.tsx
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Col, Empty, Grid, Row, Spin } from "antd";
import { useGetIdentity } from "@refinedev/core";
import { canEditData } from "../../../../app/providers/accessControlProvider";
import { HttpErrorView } from "../../../../shared/components/HttpErrorView";
import { getVerifiedUser } from "../../../../shared/lib/authGuard";
import {
  buildSmartSuggestions,
  composeSmartSearchValue,
  type SmartSuggestionItem,
} from "../../../../shared/lib/smartSearch";
import type {
  SPBDocumentGroup,
  SPBDocumentItemSummary,
  UserRole,
} from "../../../../shared/types";
import { canViewRestrictedSpb } from "../accessRules";
import { EditDocumentTitleModal } from "../components/EditDocumentTitleModal";
import { MonitoringSPBCard } from "../components/MonitoringSPBCard";
import {
  MonitoringSPBHeader,
  type MonitoringStatusCounts,
} from "../components/MonitoringSPBHeader";
import { MonitoringSPBRecentList } from "../components/MonitoringSPBRecentList";
import { MonitoringSPBToolbar } from "../components/MonitoringSPBToolbar";
import { useEditDocumentTitle } from "../hooks/useEditDocumentTitle";
import { useMonitoringSPBFilter } from "../hooks/useMonitoringSPBFilter";
import { useMonitoringSPB } from "../useMonitoringSPB";
import { SpbAnalyticsButton } from "../../analytics-spb/components/SpbAnalyticsButton";
import {
  filterAndSortSpbDocuments,
  getRecentSpbDocuments,
} from "../utils/filterAndSortSpb";
import { buildLocalTitleKey } from "../utils/titleOverrides";

export default function MonitoringSPBPage() {
  const { data, isLoading, error, refetch } = useMonitoringSPB();
  const navigate = useNavigate();

  const screens = Grid.useBreakpoint();
  const isMobile = Boolean((screens.xs || screens.sm) && !screens.md);

  const { data: identity } = useGetIdentity<{ role: UserRole }>();
  const userRole = identity?.role ?? getVerifiedUser()?.role ?? "user";
  const allowEdit = canEditData(userRole);
  const canViewRestricted = canViewRestrictedSpb();

  const {
    filter,
    setFilter,
    searchTerm,
    setSearchTerm,
    searchMode,
    setSearchMode,
    sortBy,
    setSortBy,
  } = useMonitoringSPBFilter(canViewRestricted);

  const {
    editingTitle,
    titleInput,
    setTitleInput,
    savingTitle,
    localTitles,
    openEditModal,
    closeEditModal,
    handleSaveTitle,
  } = useEditDocumentTitle(allowEdit, () => refetch?.());

  const recentItems = useMemo(() => getRecentSpbDocuments(data, 10), [data]);

  const statusCounts = useMemo<MonitoringStatusCounts>(() => {
    const counts: MonitoringStatusCounts = {
      belumDiproses: 0,
      belumPo: 0,
      sudahPo: 0,
      datang: 0,
      selesai: 0,
    };
    for (const doc of data) {
      if (doc.status === "Belum Diproses") counts.belumDiproses += 1;
      else if (doc.status === "Belum PO") counts.belumPo += 1;
      else if (doc.status === "Sudah PO") counts.sudahPo += 1;
      else if (doc.status === "Datang") counts.datang += 1;
      else if (doc.status === "Selesai") counts.selesai += 1;
    }
    return counts;
  }, [data]);

  const filteredAndSortedData = useMemo(
    () =>
      filterAndSortSpbDocuments({
        data,
        filter,
        searchTerm,
        searchMode,
        sortBy,
        localTitles,
      }),
    [data, filter, searchTerm, searchMode, sortBy, localTitles],
  );

  const searchSuggestions = useMemo<SmartSuggestionItem[]>(() => {
    if (!searchTerm.trim()) return [];

    if (searchMode === "no") {
      return buildSmartSuggestions<SPBDocumentGroup>({
        items: data,
        query: searchTerm,
        getFields: (doc) => {
          const spbKey = doc.spbNo
            ? buildLocalTitleKey("spb", doc.spbNo, doc.spbTitle)
            : null;
          const poKey = doc.poNo
            ? buildLocalTitleKey("po", doc.poNo, doc.poTitle)
            : null;
          const spbTitle =
            (spbKey && localTitles[spbKey] !== undefined
              ? localTitles[spbKey]
              : doc.spbTitle) || "";
          const poTitle =
            (poKey && localTitles[poKey] !== undefined
              ? localTitles[poKey]
              : doc.poTitle) || "";
          return [doc.spbNo, spbTitle, doc.poNo, poTitle, doc.suratJalanNo];
        },
        getValue: (doc) => {
          const spbKey = doc.spbNo
            ? buildLocalTitleKey("spb", doc.spbNo, doc.spbTitle)
            : null;
          const spbTitle =
            (spbKey && localTitles[spbKey] !== undefined
              ? localTitles[spbKey]
              : doc.spbTitle) || "";
          if (doc.spbNo) return composeSmartSearchValue(doc.spbNo, spbTitle);
          if (doc.poNo) return composeSmartSearchValue(doc.poNo, doc.poTitle);
          return String(doc.suratJalanNo ?? "");
        },
        getTitle: (doc) => {
          const spbKey = doc.spbNo
            ? buildLocalTitleKey("spb", doc.spbNo, doc.spbTitle)
            : null;
          const spbTitle =
            (spbKey && localTitles[spbKey] !== undefined
              ? localTitles[spbKey]
              : doc.spbTitle) || "";
          if (doc.spbNo) {
            return spbTitle ? `SPB ${doc.spbNo} — ${spbTitle}` : `SPB ${doc.spbNo}`;
          }
          if (doc.poNo) {
            return doc.poTitle ? `PO ${doc.poNo} — ${doc.poTitle}` : `PO ${doc.poNo}`;
          }
          return `SJ ${doc.suratJalanNo ?? "-"}`;
        },
        getSubtitle: (doc) =>
          [
            doc.poNo && doc.spbNo ? `PO: ${doc.poNo}` : null,
            `${doc.itemsCount} item`,
          ]
            .filter(Boolean)
            .join(" · ") || null,
        getBadge: (doc) => doc.status ?? null,
        getBadgeColor: (doc) =>
          doc.status === "Selesai"
            ? "green"
            : doc.status === "Datang"
              ? "cyan"
              : doc.status === "Sudah PO"
                ? "blue"
                : "orange",
        getKey: (doc) => doc.id,
        limit: 12,
      });
    }

    type AggregatedItem = SPBDocumentItemSummary & {
      docLabels: string[];
    };

    const itemMap = new Map<string, AggregatedItem>();
    for (const doc of data) {
      const docLabel = doc.spbNo
        ? `SPB ${doc.spbNo}`
        : doc.poNo
          ? `PO ${doc.poNo}`
          : doc.suratJalanNo
            ? `SJ ${doc.suratJalanNo}`
            : doc.id;

      const entries: SPBDocumentItemSummary[] =
        doc.itemDetails && doc.itemDetails.length > 0
          ? doc.itemDetails
          : (doc.itemNames ?? []).map((name) => ({ name }));

      for (const entry of entries) {
        const key = composeSmartSearchValue(
          entry.name,
          entry.size,
          entry.merk,
          entry.specification,
        ).toLowerCase();
        if (!key) continue;

        const existing = itemMap.get(key);
        if (existing) {
          if (!existing.docLabels.includes(docLabel)) {
            existing.docLabels.push(docLabel);
          }
        } else {
          itemMap.set(key, { ...entry, docLabels: [docLabel] });
        }
      }
    }

    return buildSmartSuggestions<AggregatedItem>({
      items: Array.from(itemMap.values()),
      query: searchTerm,
      getFields: (item) => [
        item.name,
        item.size,
        item.merk,
        item.specification,
      ],
      getValue: (item) =>
        composeSmartSearchValue(
          item.name,
          item.size,
          item.merk,
          item.specification,
        ),
      getTitle: (item) => item.name,
      getSize: (item) => item.size,
      getSubtitle: (item) =>
        [item.merk, item.specification].filter(Boolean).join(" · ") || null,
      getBadge: (item) =>
        item.docLabels.length === 1
          ? item.docLabels[0]
          : `${item.docLabels.length} dokumen`,
      getBadgeColor: () => "blue",
      limit: 12,
    });
  }, [data, searchMode, searchTerm, localTitles]);

  const handleCardClick = (item: SPBDocumentGroup) => {
    const params = new URLSearchParams();
    if (item.spbNo) {
      params.set("spb", String(item.spbNo));
      const spbKey = buildLocalTitleKey("spb", item.spbNo, item.spbTitle);
      const resolvedTitle =
        localTitles[spbKey] !== undefined ? localTitles[spbKey] : item.spbTitle;
      if (resolvedTitle) params.set("judul", String(resolvedTitle));
    } else if (item.poNo && item.poNo !== "NO_PO" && item.poNo !== "-") {
      params.set("po", String(item.poNo));
    } else if (item.suratJalanNo) {
      params.set("sj", String(item.suratJalanNo));
    }
    navigate(`/monitoring-spb/detail?${params.toString()}`);
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: 64 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <HttpErrorView
        error={error}
        context="MonitoringSPBPage"
        onRetry={() => refetch?.()}
      />
    );
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "100%",
        overflowX: "hidden",
      }}
    >
      <div className="spb-page-container">
        <MonitoringSPBHeader
          totalDocuments={data.length}
          statusCounts={statusCounts}
          canViewRestricted={canViewRestricted}
        />

        <MonitoringSPBRecentList
          items={recentItems}
          onCardClick={handleCardClick}
        />

        <MonitoringSPBToolbar
          searchMode={searchMode}
          onSearchModeChange={setSearchMode}
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          suggestions={searchSuggestions}
          filter={filter}
          onFilterChange={setFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          canViewRestricted={canViewRestricted}
          filteredCount={filteredAndSortedData.length}
          totalCount={data.length}
        />

        <Row gutter={[16, 16]}>
          {filteredAndSortedData.map((item) => (
            <Col xs={24} sm={12} md={8} lg={6} key={item.id}>
              <MonitoringSPBCard
                item={item}
                allowEdit={allowEdit}
                localTitles={localTitles}
                onCardClick={handleCardClick}
                onEditTitle={openEditModal}
                isMobile={isMobile}
              />
            </Col>
          ))}
        </Row>

        {filteredAndSortedData.length === 0 && (
          <div style={{ textAlign: "center", padding: 48, width: "100%" }}>
            <Empty description="Tidak ada data yang cocok dengan pencarian/filter." />
          </div>
        )}
      </div>

      {allowEdit && (
        <EditDocumentTitleModal
          editingTitle={editingTitle}
          titleInput={titleInput}
          onTitleInputChange={setTitleInput}
          savingTitle={savingTitle}
          onCancel={closeEditModal}
          onSave={handleSaveTitle}
        />
      )}

      <SpbAnalyticsButton />
    </div>
  );
}
