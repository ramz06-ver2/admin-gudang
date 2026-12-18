// src/features/spb/spb-monitoring/components/ItemDetailRowsBuilder.tsx
import { Tag, Typography } from "antd";
import type { SPBItemDetail } from "../../../../shared/types";
import { formatDate } from "../../../../shared/lib/format";
import type { DetailRow } from "../types";
import { getItemDetailStatusColor } from "../utils/statusHelpers";
import { SourceFileLink } from "./SourceFileLink";

const { Text } = Typography;

const renderDocWithFileIcon = (
  docNo: string | number | null | undefined,
  url: string | null | undefined,
  label: string,
  testId: string,
) => {
  const displayNo =
    docNo !== null && docNo !== undefined && String(docNo).trim() !== ""
      ? String(docNo)
      : "-";

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <Text strong={displayNo !== "-"}>{displayNo}</Text>
      <SourceFileLink
        url={url}
        label={label}
        testId={testId}
        fontSize={16}
        stopPropagation={false}
      />
    </span>
  );
};

/**
 * Membangun 21 baris rincian lengkap untuk halaman Rincian Barang (Item Detail),
 * termasuk No SPB, No PO, dan No Surat Jalan beserta ikon file biru.
 */
export const buildItemDetailRows = (
  item: SPBItemDetail,
  _type?: string,
): DetailRow[] => {
  const sjNo =
    item.no_surat_jalan !== null &&
    item.no_surat_jalan !== undefined &&
    String(item.no_surat_jalan).trim() !== ""
      ? String(item.no_surat_jalan)
      : "-";

  return [
    {
      key: "1",
      field: "No SPB",
      value: renderDocWithFileIcon(
        item.no_spb,
        item.spbSourceFile,
        `Buka file asli SPB ${item.no_spb || "-"}`,
        "item-source-file-spb",
      ),
    },
    {
      key: "2",
      field: "Tanggal SPB",
      value: item.tanggal_spb ? formatDate(item.tanggal_spb) : "-",
    },
    {
      key: "3",
      field: "Nama Barang",
      value: <Text strong>{item.nama_barang || "-"}</Text>,
    },
    { key: "4", field: "Ukuran", value: item.ukuran || "-" },
    {
      key: "5",
      field: "Jumlah Permintaan",
      value:
        item.jumlah_permintaan !== null && item.jumlah_permintaan !== undefined
          ? item.jumlah_permintaan
          : "-",
    },
    { key: "6", field: "Satuan", value: item.satuan || "-" },
    {
      key: "7",
      field: "No PO",
      value: renderDocWithFileIcon(
        item.no_po,
        item.poSourceFile,
        `Buka file asli PO ${item.no_po || "-"}`,
        "item-source-file-po",
      ),
    },
    {
      key: "8",
      field: "Tanggal PO",
      value: item.tanggal_po ? formatDate(item.tanggal_po) : "-",
    },
    {
      key: "9",
      field: "No Surat Jalan",
      value: renderDocWithFileIcon(
        sjNo,
        item.sjSourceFile,
        `Buka file asli Surat Jalan ${sjNo}`,
        "item-source-file-sj",
      ),
    },
    { key: "10", field: "Supplier", value: item.supplier || "-" },
    { key: "11", field: "Merk", value: item.merk || "-" },
    {
      key: "12",
      field: "Spesifikasi Teknis",
      value: item.spesifikasi_teknis || "-",
    },
    {
      key: "13",
      field: "Lokasi Pemasangan",
      value: item.lokasi_pemasangan || "-",
    },
    {
      key: "14",
      field: "Rencana Pemasangan",
      value: item.rencana_pemasangan || "-",
    },
    {
      key: "15",
      field: "Tanggal Datang",
      value: item.tanggal_datang ? formatDate(item.tanggal_datang) : "-",
    },
    { key: "16", field: "Qty Datang", value: item.qty_datang ?? 0 },
    {
      key: "17",
      field: "Satuan (Datang)",
      value: item.satuan_datang || "-",
    },
    { key: "18", field: "Lama Proses", value: item.lama_proses || "-" },
    {
      key: "19",
      field: "Kurang/Lebih",
      value: item.kurang_lebih ?? "-",
    },
    { key: "20", field: "Keterangan", value: item.keterangan || "-" },
    {
      key: "21",
      field: "Status",
      value: (
        <Tag
          color={getItemDetailStatusColor(item.status)}
          style={{ margin: 0, fontWeight: 600, borderRadius: 6 }}
        >
          {item.status || "-"}
        </Tag>
      ),
    },
  ];
};
