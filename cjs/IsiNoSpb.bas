Attribute VB_Name = "IsiNoSpb"
Option Explicit

' =============================================================================
' MACRO: IsiNoSpbKosong
' Fungsi : Mengisi kolom B ("NO SPB") yang masih kosong dengan mengikuti
'          NO SPB terakhir di atasnya pada sheet "Monitoring Atiara".
' Aturan : HANYA mengisi jika kolom C ("TGL SPB") TIDAK kosong.
'          Jika "TGL SPB" kosong -> "NO SPB" dibiarkan kosong.
'          Tidak menimpa "NO SPB" yang sudah terisi.
' Catatan: Jika copy-paste manual ke Module1, HAPUS baris pertama:
'          Attribute VB_Name = "IsiNoSpb"
' =============================================================================

Public Sub IsiNoSpbKosong()
    Const SHEET_NAME As String = "Monitoring Atiara"
    Const COL_SPB As Long = 2      ' Kolom B: NO SPB
    Const COL_TGL As Long = 3      ' Kolom C: TGL SPB
    Const COL_NAMA As Long = 5     ' Kolom E: NAMA BARANG
    Const START_ROW As Long = 4

    Dim ws As Worksheet
    Dim lastRow As Long
    Dim lastRowNama As Long
    Dim lastRowTgl As Long
    Dim lastRowSpb As Long
    Dim r As Long

    Dim lastSpb As Variant
    Dim hasLastSpb As Boolean
    Dim rawSpb As Variant
    Dim curSpbText As String
    Dim hasTgl As Boolean

    Dim cntFilled As Long
    Dim cntSkipNoTgl As Long
    Dim cntExisting As Long

    Dim prevScreenUpdating As Boolean
    Dim prevEnableEvents As Boolean
    Dim prevCalc As XlCalculation

    On Error GoTo ErrHandler
    Set ws = ThisWorkbook.Worksheets(SHEET_NAME)

    prevScreenUpdating = Application.ScreenUpdating
    prevEnableEvents = Application.EnableEvents
    prevCalc = Application.Calculation

    Application.ScreenUpdating = False
    Application.EnableEvents = False
    Application.Calculation = xlCalculationManual

    lastRowSpb = ws.Cells(ws.Rows.Count, COL_SPB).End(xlUp).Row
    lastRowTgl = ws.Cells(ws.Rows.Count, COL_TGL).End(xlUp).Row
    lastRowNama = ws.Cells(ws.Rows.Count, COL_NAMA).End(xlUp).Row
    lastRow = Application.WorksheetFunction.Max(lastRowSpb, lastRowTgl, lastRowNama)

    If lastRow < START_ROW Then GoTo CleanUp

    hasLastSpb = False
    For r = START_ROW To lastRow
        rawSpb = ws.Cells(r, COL_SPB).Value
        curSpbText = Trim$(CStr(rawSpb))
        hasTgl = (Len(Trim$(CStr(ws.Cells(r, COL_TGL).Value))) > 0)

        If Len(curSpbText) > 0 Then
            ' Simpan nilai NO SPB terakhir (preserve tipe angka/teks & formatnya)
            lastSpb = rawSpb
            hasLastSpb = True
            cntExisting = cntExisting + 1
        Else
            If hasTgl Then
                If hasLastSpb And Not ws.Cells(r, COL_SPB).MergeCells Then
                    ws.Cells(r, COL_SPB).Value = lastSpb
                    cntFilled = cntFilled + 1
                End If
            Else
                ' Tanggal SPB kosong -> jangan dikasih NO SPB
                If Len(Trim$(CStr(ws.Cells(r, COL_NAMA).Value))) > 0 Then
                    cntSkipNoTgl = cntSkipNoTgl + 1
                End If
            End If
        End If
    Next r

    MsgBox "Selesai melengkapi NO SPB di sheet '" & SHEET_NAME & "'!" & vbCrLf & vbCrLf & _
           "NO SPB berhasil diisi           : " & cntFilled & vbCrLf & _
           "Sudah terisi (tidak diubah)     : " & cntExisting & vbCrLf & _
           "Dilewati (TGL SPB kosong)       : " & cntSkipNoTgl, _
           vbInformation, "Isi NO SPB"

CleanUp:
    Application.ScreenUpdating = prevScreenUpdating
    Application.EnableEvents = prevEnableEvents
    Application.Calculation = prevCalc
    Exit Sub

ErrHandler:
    MsgBox "Terjadi kesalahan pada baris " & r & ": " & Err.Description, vbCritical, "Isi NO SPB"
    Resume CleanUp
End Sub
