// src/features/spb/spb-monitoring/components/MonitoringSPBCard.tsx
import type { MouseEvent } from "react";
import { Button, Card, Divider, Tag, Typography, theme } from "antd";
import {
  ArrowRightOutlined,
  CalendarOutlined,
  EditOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import type { SPBDocumentGroup } from "../../../../shared/types";
import { formatDate } from "../../../../shared/lib/format";
import {
  getCardStatusAccent,
  getCardStatusColor,
} from "../utils/statusHelpers";
import { buildLocalTitleKey } from "../utils/titleOverrides";
import { SourceFileLink } from "./SourceFileLink";

const { Text } = Typography;

export interface MonitoringSPBCardProps {
  item: SPBDocumentGroup;
  allowEdit: boolean;
  localTitles: Record<string, string>;
  onCardClick: (item: SPBDocumentGroup) => void;
  onEditTitle: (
    e: MouseEvent,
    type: "spb" | "po",
    docNo: string,
    currentTitle?: string | null,
  ) => void;
  isMobile?: boolean;
}

export const MonitoringSPBCard = ({
  item,
  allowEdit,
  localTitles,
  onCardClick,
  onEditTitle,
  isMobile = false,
}: MonitoringSPBCardProps) => {
  const { token } = theme.useToken();

  const hasSPB = item.spbNo !== null && item.spbNo !== "NO_SPB";
  const hasPO =
    item.poNo !== null && item.poNo !== "NO_PO" && item.poNo !== "-";
  const hasSJ = !hasSPB && !hasPO && item.suratJalanNo;

  const spbKey =
    hasSPB && item.spbNo
      ? buildLocalTitleKey("spb", item.spbNo, item.spbTitle)
      : null;
  const poKey =
    hasPO && item.poNo
      ? buildLocalTitleKey("po", item.poNo, item.poTitle)
      : null;

  const resolvedSpbTitle =
    spbKey && localTitles[spbKey] !== undefined
      ? localTitles[spbKey]
      : item.spbTitle;
  const resolvedPoTitle =
    poKey && localTitles[poKey] !== undefined
      ? localTitles[poKey]
      : item.poTitle;

  const statusAccent = getCardStatusAccent(item.status);

  return (
    <Card
      hoverable
      className="spb-doc-card"
      onClick={() => onCardClick(item)}
      style={{
        borderRadius: 14,
        height: "100%",
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
        cursor: "pointer",
      }}
      styles={{
        body: {
          padding: 16,
          height: "100%",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      {/* Top accent indicator */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: statusAccent,
        }}
      />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
        {hasSPB && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 2,
              }}
            >
              <Text
                type="secondary"
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.02em",
                }}
              >
                No. SPB
              </Text>
              {allowEdit && (
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined style={{ fontSize: 12 }} />}
                  aria-label={`Edit judul SPB ${item.spbNo}`}
                  data-testid={`edit-spb-title-${item.spbNo}`}
                  title="Edit judul SPB"
                  style={{
                    padding: "0 4px",
                    height: 22,
                    minWidth: 22,
                    color: token.colorTextTertiary,
                  }}
                  onClick={(e) =>
                    onEditTitle(e, "spb", String(item.spbNo), resolvedSpbTitle)
                  }
                />
              )}
            </div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 16,
                color: token.colorText,
                wordBreak: "break-word",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                lineHeight: 1.35,
              }}
            >
              <span>{item.spbNo}</span>
              {resolvedSpbTitle && (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: token.colorTextSecondary,
                    marginLeft: 6,
                  }}
                >
                  - {resolvedSpbTitle}
                </span>
              )}
              {!isMobile && (
                <SourceFileLink
                  url={item.spbSourceFile}
                  label={`Buka file asli SPB ${item.spbNo}`}
                  testId={`source-file-spb-${item.spbNo}`}
                />
              )}
            </div>
          </div>
        )}

        {hasSPB && hasPO && (
          <Divider
            style={{
              margin: "8px 0",
              borderColor: token.colorBorderSecondary,
            }}
          />
        )}

        {hasPO && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 2,
              }}
            >
              <Text
                type="secondary"
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.02em",
                }}
              >
                No. PO
              </Text>
              {allowEdit && (
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined style={{ fontSize: 12 }} />}
                  aria-label={`Edit judul PO ${item.poNo}`}
                  data-testid={`edit-po-title-${item.poNo}`}
                  title="Edit judul PO"
                  style={{
                    padding: "0 4px",
                    height: 22,
                    minWidth: 22,
                    color: token.colorTextTertiary,
                  }}
                  onClick={(e) =>
                    onEditTitle(e, "po", String(item.poNo), resolvedPoTitle)
                  }
                />
              )}
            </div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 15,
                color: token.colorText,
                wordBreak: "break-word",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                lineHeight: 1.35,
              }}
            >
              <span>{item.poNo}</span>
              {resolvedPoTitle && (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: token.colorTextSecondary,
                    marginLeft: 6,
                  }}
                >
                  - {resolvedPoTitle}
                </span>
              )}
              {!isMobile && (
                <SourceFileLink
                  url={item.poSourceFile}
                  label={`Buka file asli PO ${item.poNo}`}
                  testId={`source-file-po-${item.poNo}`}
                />
              )}
            </div>
          </div>
        )}

        {hasSJ && (
          <div>
            <Text
              type="secondary"
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.02em",
              }}
            >
              No. Surat Jalan
            </Text>
            <div
              style={{
                fontWeight: 700,
                fontSize: 16,
                color: token.colorText,
                wordBreak: "break-word",
                marginTop: 2,
              }}
            >
              {item.suratJalanNo}
            </div>
          </div>
        )}
      </div>

      {/* Metadata & Status */}
      <div
        style={{
          marginTop: 14,
          padding: "8px 10px",
          borderRadius: 10,
          background: token.colorFillAlter,
          fontSize: 12,
          color: token.colorTextSecondary,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <InboxOutlined style={{ fontSize: 12, color: token.colorTextTertiary }} />
            Total: {item.itemsCount} Barang
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <CalendarOutlined style={{ fontSize: 12, color: token.colorTextTertiary }} />
            Tanggal: {item.date !== "-" ? formatDate(item.date) : "-"}
          </span>
        </div>
        <Tag
          color={getCardStatusColor(item.status)}
          style={{ margin: 0, fontWeight: 600, borderRadius: 6 }}
        >
          {item.status || "Belum PO"}
        </Tag>
      </div>

      {/* Footer CTA */}
      <div
        style={{
          marginTop: 12,
          paddingTop: 10,
          borderTop: `1px dashed ${token.colorBorderSecondary}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: token.colorPrimary,
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        <span>Lihat detail</span>
        <ArrowRightOutlined />
      </div>
    </Card>
  );
};
