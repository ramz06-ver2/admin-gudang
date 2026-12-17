// src/features/spb/spb-monitoring/pages/MonitoringSPBPage.tsx
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Col, Empty, Grid, Row, Spin } from "antd";
import { useGetIdentity } from "@refinedev/core";
import { canEditData } from "../../../../app/providers/accessControlProvider";
import { HttpErrorView } from "../../../../shared/components/HttpErrorView";
import { getVerifiedUser } from "../../../../shared/lib/authGuard";
import type { SPBDocumentGroup, UserRole } from "../../../../shared/types";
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
