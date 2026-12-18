// src/features/spb/spb-monitoring/components/MonitoringDetailHeader.tsx
import { Button, Card, Col, Row, Space, Tag, Typography, theme } from "antd";
import { ArrowLeftOutlined, CheckCircleFilled } from "@ant-design/icons";
import type { UniquePoInfo, UniqueSuratJalanInfo } from "../types";
import { SourceFileLink } from "./SourceFileLink";

const { Title, Text } = Typography;

export interface MonitoringDetailHeaderProps {
  spbNo: string | null;
  spbTitle: string | null | undefined;
  spbSourceFile?: string | null;
  uniquePos: UniquePoInfo[];
  uniqueSjs?: UniqueSuratJalanInfo[];
  sjNo: string | null;
  onBack: () => void;
}

export const MonitoringDetailHeader = ({
  spbNo,
  spbTitle,
  spbSourceFile,
  uniquePos,
  uniqueSjs = [],
  sjNo,
  onBack,
}: MonitoringDetailHeaderProps) => {
  const { token } = theme.useToken();

  const resolvedSjs: UniqueSuratJalanInfo[] =
    uniqueSjs.length > 0
      ? uniqueSjs
      : sjNo
        ? [{ no: sjNo, file: null }]
        : [];

  return (
    <div
      style={{
        marginBottom: 18,
        padding: "16px 20px",
        borderRadius: 16,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
      }}
    >
      <Space align="start" size={12} style={{ width: "100%" }}>
        <Button
          type="text"
          size="large"
          icon={<ArrowLeftOutlined />}
          onClick={onBack}
          aria-label="Kembali ke Monitoring SPB"
          style={{ marginTop: 2 }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <Title level={3} style={{ margin: 0, lineHeight: 1.25 }}>
            Detail SPB / PO
          </Title>
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
            {spbNo && (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                <Tag color="blue" style={{ margin: 0, fontWeight: 600 }}>
                  SPB
                </Tag>
                <Text strong style={{ fontSize: 17 }}>
                  SPB: {spbNo}
                  {spbTitle ? ` - ${spbTitle}` : ""}
                </Text>
                <SourceFileLink
                  url={spbSourceFile}
                  label={`Buka file asli SPB ${spbNo}`}
                  testId={`source-file-spb-${spbNo}`}
                  fontSize={18}
                  stopPropagation={false}
                />
              </div>
            )}

            {uniquePos.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Tag color="geekblue" style={{ margin: 0, fontWeight: 600 }}>
                  PO
                </Tag>
                <Text strong style={{ fontSize: 16 }}>
                  PO:{" "}
                </Text>
                {uniquePos.map((po, idx) => (
                  <span
                    key={po.no}
                    style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                  >
                    <Text strong style={{ fontSize: 16 }}>
                      {po.no}
                    </Text>
                    <SourceFileLink
                      url={po.file}
                      label={`Buka file asli PO ${po.no}`}
                      testId={`source-file-po-${po.no}`}
                      fontSize={16}
                      stopPropagation={false}
                    />
                    {idx < uniquePos.length - 1 && (
                      <Text strong style={{ fontSize: 16, marginLeft: 2 }}>
                        ,
                      </Text>
                    )}
                  </span>
                ))}
              </div>
            )}

            {resolvedSjs.length > 0 && (
              <div
                data-testid="detail-header-surat-jalan"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Tag color="cyan" style={{ margin: 0, fontWeight: 600 }}>
                  SJ
                </Tag>
                {resolvedSjs.length === 1 ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Text strong style={{ fontSize: 16 }}>
                      Surat Jalan: {resolvedSjs[0].no}
                    </Text>
                    <SourceFileLink
                      url={resolvedSjs[0].file}
                      label={`Buka file asli Surat Jalan ${resolvedSjs[0].no}`}
                      testId={`source-file-sj-${resolvedSjs[0].no}`}
                      fontSize={16}
                      stopPropagation={false}
                    />
                  </span>
                ) : (
                  <>
                    <Text strong style={{ fontSize: 16 }}>
                      Surat Jalan:{" "}
                    </Text>
                    {resolvedSjs.map((sj, idx) => (
                      <span
                        key={sj.no}
                        style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                      >
                        <Text strong style={{ fontSize: 16 }}>
                          {sj.no}
                        </Text>
                        <SourceFileLink
                          url={sj.file}
                          label={`Buka file asli Surat Jalan ${sj.no}`}
                          testId={`source-file-sj-${sj.no}`}
                          fontSize={16}
                          stopPropagation={false}
                        />
                        {idx < resolvedSjs.length - 1 && (
                          <Text strong style={{ fontSize: 16, marginLeft: 2 }}>
                            ,
                          </Text>
                        )}
                      </span>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </Space>
    </div>
  );
};

const StatusSummaryCard = ({
  title,
  active,
}: {
  title: string;
  active: boolean;
}) => {
  const { token } = theme.useToken();

  return (
    <Card
      size="small"
      style={{
        borderRadius: 12,
        backgroundColor: active ? token.colorSuccessBg : token.colorFillAlter,
        borderColor: active ? token.colorSuccessBorder : token.colorBorderSecondary,
        textAlign: "center",
      }}
    >
      <Space size={6}>
        {active && <CheckCircleFilled style={{ color: token.colorSuccess }} />}
        <span
          style={{
            color: active ? token.colorSuccess : token.colorTextTertiary,
            fontWeight: active ? 700 : 500,
          }}
        >
          {title}
        </span>
      </Space>
    </Card>
  );
};

export const MonitoringPoStatusRow = ({
  belumDiPo,
  sudahDiPo,
}: {
  belumDiPo: boolean;
  sudahDiPo: boolean;
}) => (
  <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
    <Col xs={12} md={12}>
      <StatusSummaryCard title="Belum di PO" active={belumDiPo} />
    </Col>
    <Col xs={12} md={12}>
      <StatusSummaryCard title="Sudah di PO" active={sudahDiPo} />
    </Col>
  </Row>
);
