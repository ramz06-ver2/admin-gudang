Attribute VB_Name = "IsiSkupPekerjaan"
Option Explicit

' =============================================================================
' MACRO: TambahDanIsiSkupPekerjaan
' Fungsi : Menambahkan kolom baru "SKUP PEKERJAAN" (setelah kolom G "SKUP PEK")
'          pada sheet "Monitoring Atiara" dan mengisinya otomatis menjadi:
'          ELEKTRIKAL | MEKANIKAL | HVAC | DUCTING | OFFICE | LAIN-LAIN
' Catatan: Jika copy-paste manual ke Module1, HAPUS baris pertama:
'          Attribute VB_Name = "IsiSkupPekerjaan"
' =============================================================================

Public Sub TambahDanIsiSkupPekerjaan()
    Const SHEET_NAME As String = "Monitoring Atiara"
    Const HEADER_ROW As Long = 3
    Const START_ROW As Long = 4
    Const COL_SPB As Long = 2          ' Kolom B: NO SPB
    Const COL_NAMA As Long = 5         ' Kolom E: NAMA BARANG
    Const COL_KAT As Long = 6          ' Kolom F: KATAGORI
    Const COL_SKUP_LAMA As Long = 7    ' Kolom G: SKUP PEK
    Const TARGET_HEADER As String = "SKUP PEKERJAAN"
    Const OVERWRITE_EXISTING As Boolean = False  ' Ubah True jika ingin menimpa isi lama

    Dim ws As Worksheet
    Dim colTarget As Long
    Dim colMerk As Long
    Dim colSpek As Long
    Dim colKet As Long
    Dim lastRow As Long
    Dim r As Long
    Dim lastSpb As String
    Dim curSpb As String
    Dim rawNama As String
    Dim rawKat As String
    Dim rawSkupLama As String
    Dim rawMerk As String
    Dim rawSpek As String
    Dim rawKet As String
    Dim curVal As String
    Dim hasil As String

    Dim cntEl As Long, cntMek As Long, cntHvac As Long
    Dim cntDuct As Long, cntOffice As Long, cntLain As Long
    Dim cntExisting As Long, cntSkip As Long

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

    ' 1. Cek apakah kolom "SKUP PEKERJAAN" sudah ada; jika belum, sisipkan setelah kolom G
    colTarget = FindHeaderColumn(ws, HEADER_ROW, TARGET_HEADER)
    If colTarget = 0 Then
        colTarget = COL_SKUP_LAMA + 1
        ws.Columns(colTarget).Insert Shift:=xlToRight, CopyOrigin:=xlFormatFromLeftOrAbove
        ws.Cells(HEADER_ROW, colTarget).Value = TARGET_HEADER
        ws.Cells(HEADER_ROW, COL_SKUP_LAMA).Copy
        ws.Cells(HEADER_ROW, colTarget).PasteSpecial Paste:=xlPasteFormats
        Application.CutCopyMode = False
        ws.Columns(colTarget).ColumnWidth = 18
    End If

    ' 2. Cari kolom pendukung SETELAH kemungkinan sisipan kolom
    colMerk = FindHeaderColumn(ws, HEADER_ROW, "MERK")
    colSpek = FindHeaderColumn(ws, HEADER_ROW, "SPESIFIKASI TEKNIS")
    colKet = FindHeaderColumn(ws, HEADER_ROW, "KETERANGAN")

    lastRow = ws.Cells(ws.Rows.Count, COL_NAMA).End(xlUp).Row
    If lastRow < START_ROW Then GoTo CleanUp

    lastSpb = ""
    For r = START_ROW To lastRow
        curSpb = NormalizeText(CStr(ws.Cells(r, COL_SPB).Value))
        If Len(curSpb) > 0 Then
            lastSpb = UCase$(curSpb)
        End If

        rawNama = NormalizeText(CStr(ws.Cells(r, COL_NAMA).Value))
        If Len(rawNama) = 0 Then GoTo NextRow

        curVal = NormalizeText(CStr(ws.Cells(r, colTarget).Value))
        If Len(curVal) > 0 And Not OVERWRITE_EXISTING Then
            cntExisting = cntExisting + 1
            GoTo NextRow
        End If

        ' Lewati baris judul / sub-komponen panel yang tidak relevan
        If IsHeaderOrSubRow(rawNama) Then
            cntSkip = cntSkip + 1
            GoTo NextRow
        End If

        rawKat = NormalizeText(CStr(ws.Cells(r, COL_KAT).Value))
        rawSkupLama = NormalizeText(CStr(ws.Cells(r, COL_SKUP_LAMA).Value))
        rawMerk = IIf(colMerk > 0, NormalizeText(CStr(ws.Cells(r, colMerk).Value)), "")
        rawSpek = IIf(colSpek > 0, NormalizeText(CStr(ws.Cells(r, colSpek).Value)), "")
        rawKet = IIf(colKet > 0, NormalizeText(CStr(ws.Cells(r, colKet).Value)), "")

        hasil = ClassifySkupPekerjaan(lastSpb, rawNama, rawKat, rawSkupLama, rawMerk, rawSpek, rawKet)
        ws.Cells(r, colTarget).Value = hasil

        Select Case hasil
            Case "ELEKTRIKAL": cntEl = cntEl + 1
            Case "MEKANIKAL": cntMek = cntMek + 1
            Case "HVAC": cntHvac = cntHvac + 1
            Case "DUCTING": cntDuct = cntDuct + 1
            Case "OFFICE": cntOffice = cntOffice + 1
            Case Else: cntLain = cntLain + 1
        End Select
NextRow:
    Next r

    MsgBox "Selesai mengisi kolom '" & TARGET_HEADER & "' di sheet '" & SHEET_NAME & "'!" & vbCrLf & vbCrLf & _
           "ELEKTRIKAL : " & cntEl & vbCrLf & _
           "MEKANIKAL  : " & cntMek & vbCrLf & _
           "HVAC       : " & cntHvac & vbCrLf & _
           "DUCTING    : " & cntDuct & vbCrLf & _
           "OFFICE     : " & cntOffice & vbCrLf & _
           "LAIN-LAIN  : " & cntLain & vbCrLf & _
           "-----------------------------------" & vbCrLf & _
           "Sudah terisi (tidak diubah) : " & cntExisting & vbCrLf & _
           "Baris judul/sub dilewati    : " & cntSkip, _
           vbInformation, "Isi Skup Pekerjaan"

CleanUp:
    Application.ScreenUpdating = prevScreenUpdating
    Application.EnableEvents = prevEnableEvents
    Application.Calculation = prevCalc
    Exit Sub

ErrHandler:
    MsgBox "Terjadi kesalahan pada baris " & r & ": " & Err.Description, vbCritical, "Isi Skup Pekerjaan"
    Resume CleanUp
End Sub

Private Function FindHeaderColumn(ByVal ws As Worksheet, ByVal headerRow As Long, ByVal headerName As String) As Long
    Dim lastCol As Long
    Dim c As Long
    Dim cellText As String
    lastCol = ws.Cells(headerRow, ws.Columns.Count).End(xlToLeft).Column
    For c = 1 To lastCol
        cellText = NormalizeText(CStr(ws.Cells(headerRow, c).Value))
        If UCase$(cellText) = UCase$(headerName) Then
            FindHeaderColumn = c
            Exit Function
        End If
    Next c
    FindHeaderColumn = 0
End Function

Private Function NormalizeText(ByVal s As String) As String
    Dim t As String
    t = Replace(s, vbCr, " ")
    t = Replace(t, vbLf, " ")
    t = Replace(t, Chr(160), " ")
    t = Trim$(t)
    Do While InStr(t, "  ") > 0
        t = Replace(t, "  ", " ")
    Loop
    NormalizeText = t
End Function

Private Function IsHeaderOrSubRow(ByVal rawNama As String) As Boolean
    Dim nm As String
    nm = LCase$(rawNama)
    Select Case nm
        Case "pekerjaan sprinkler", "fitting fiting", "material bantu", _
             "all material schneider", "timer", "kontraktor", "kontaktor", _
             "overload", "box 50x70x20 power coating", "material support"
            IsHeaderOrSubRow = True
        Case Else
            IsHeaderOrSubRow = False
    End Select
End Function

Private Function HasAny(ByVal txt As String, ParamArray terms() As Variant) As Boolean
    Dim i As Long
    For i = LBound(terms) To UBound(terms)
        If InStr(1, txt, CStr(terms(i)), vbTextCompare) > 0 Then
            HasAny = True
            Exit Function
        End If
    Next i
    HasAny = False
End Function

Private Function StartsWithAny(ByVal txt As String, ParamArray prefixes() As Variant) As Boolean
    Dim i As Long
    Dim p As String
    For i = LBound(prefixes) To UBound(prefixes)
        p = CStr(prefixes(i))
        If LCase$(Left$(txt, Len(p))) = LCase$(p) Then
            StartsWithAny = True
            Exit Function
        End If
    Next i
    StartsWithAny = False
End Function

Private Function HasWord(ByVal txt As String, ByVal word As String) As Boolean
    Dim padded As String
    Dim cleaned As String
    cleaned = LCase$(txt)
    cleaned = Replace(cleaned, "(", " ")
    cleaned = Replace(cleaned, ")", " ")
    cleaned = Replace(cleaned, ",", " ")
    cleaned = Replace(cleaned, "/", " ")
    cleaned = Replace(cleaned, "-", " ")
    cleaned = Replace(cleaned, ":", " ")
    cleaned = Replace(cleaned, ".", " ")
    cleaned = Replace(cleaned, ";", " ")
    padded = " " & cleaned & " "
    HasWord = (InStr(1, padded, " " & LCase$(word) & " ", vbTextCompare) > 0)
End Function

Private Function ClassifySkupPekerjaan( _
    ByVal spbNo As String, _
    ByVal rawNama As String, _
    ByVal rawKat As String, _
    ByVal rawSkupLama As String, _
    ByVal rawMerk As String, _
    ByVal rawSpek As String, _
    ByVal rawKet As String _
) As String
    Dim nm As String
    Dim ctx As String
    nm = LCase$(rawNama)
    ctx = LCase$(rawNama & " " & rawSpek & " " & rawMerk & " " & rawKet & " " & rawSkupLama)

    ' --- 1. OFFICE (SPB 1A & item kantor murni) ---
    If spbNo = "1A" Or UCase$(rawKat) = "OFFICE" Or UCase$(rawSkupLama) = "OFFICE" Then
        If HasAny(nm, "ac split") Then
            ClassifySkupPekerjaan = "HVAC"
        ElseIf nm = "box panel listrik temporary" Then
            ClassifySkupPekerjaan = "ELEKTRIKAL"
        Else
            ClassifySkupPekerjaan = "OFFICE"
        End If
        Exit Function
    End If

    ' --- 2. DUCTING ---
    If HasAny(nm, "ducting", "round duct", "fleksible round duct", "flexible duct", _
                  "seng bjls", "bjls", "spigot damper", "spigot shock", "ball joint damper", _
                  "terpal canvas ducting", "cutter ducting", "gunting bjls", _
                  "glasswool", "alluminium foil", "aluminium foil", "aluminium shape disk", _
                  "paku spindel pin", "bayonet", "cover angle", "invisible flange", _
                  "reinforcement bar", "ductape", "fiberglass cloth") Then
        ClassifySkupPekerjaan = "DUCTING"
        Exit Function
    End If

    ' --- 3. HVAC (AC, Refrigerant, Pipa Tembaga, Isolasi Pipa AC, Exhaust, Panel AC) ---
    If HasAny(nm, "ac split", "cassette", "vrf", "hvac", "mvac", "exhaust fan", _
                  "refrigent", "refrigerant", "pipa tembaga", "copper pipe", "refnet", _
                  "freon", "armaflex", "insulflex", "isolasi pipa", "pentil pipa ac", _
                  "analizer", "charging valve", "flaring", "termometer laser", _
                  "pac -", "pac-", "p.ou - ac", "p.ou -") Or _
       HasAny(ctx, "pipa ac", "drain ac", "ac ", "freon", "r32", "r410", "armaflex") Then
        ClassifySkupPekerjaan = "HVAC"
        Exit Function
    End If

    ' --- 4. ELEKTRIKAL (Kabel, Conduit, Panel, Lampu, Stop Kontak, Saklar, ICT, Petir, Grounding) ---
    If StartsWithAny(nm, "kabel", "putr", "putm", "transformator", "trafo", "pl-", "pl -", _
                         "pp-", "pp -", "pp.", "sdp-", "pc-p", "pc -", "p-outdoor", "p.outdoor", _
                         "capacitor bank", "bocx control panel", "busbar grounding", "copper rod", _
                         "tombak penangkal petir", "clamp copper rod", "isolasi listrik", _
                         "isolasi karet", "isolasi rubber", "isolasi bakar", "lasdop", _
                         "skun", "vinil skun", "shock skun", "jointing kabel", _
                         "inbow doos", "cross doos", "tee doos", "clamp conduit", "fleksibel conduit", _
                         "shock conduit", "pipa conduit") Or _
       HasAny(nm, "box panel", "panel listrik", "stop kontak", "saklar", "steker", _
                  "lampu", "photocell", "obstruction lamp", "conector kabel", "kabel ties", _
                  "merger grounding", "merger instalasi", "multitester", "tang ampere", "tang skun", _
                  "cramping tool", "lamp test utp", "bending pipa conduit", "per bending", _
                  "rj 11", "rj 45", "utp", "itc", "frc", "grounding", "penangkal petir", _
                  "fisher", "stapping screw") Or _
       HasWord(nm, "mcb") Or HasWord(nm, "mccb") Or HasWord(nm, "nyy") Or _
       HasWord(nm, "nym") Or HasWord(nm, "nymhy") Or HasWord(nm, "nya") Or _
       UCase$(rawSkupLama) = "EL EC" Then
        ClassifySkupPekerjaan = "ELEKTRIKAL"
        Exit Function
    End If

    ' --- 5. MEKANIKAL (Pemipaan, Valve, Hydrant, Sprinkler, Pompa, Kolam Renang, Tangki, Gas/Alat Las) ---
    If StartsWithAny(nm, "pipa", "pvc aw", "ppr", "elbow", "tee ", "tee-", "reducer", "reduser", _
                         "sock", "sok drat", "shock", "flange", "blind flange", "bushing", "dop ", _
                         "double neple", "plug bs", "water mur", "watermur", _
                         "male thread adaptor", "female thread adaptor", _
                         "diesel pump", "electric pump", "jockey pump", "chemical pump", _
                         "circulation pump", "swimming pool pump", "pompa", "hand pump", _
                         "hydrostar", "hydrostrom", "75079rx", "chemoflo", _
                         "ar 20stp hx mt heat pump", "heat pump", "sand filter", "swim filter", _
                         "s900", "sand silica", "chemical tank", "tangki solar", "skimer", "skimmer") Or _
       HasAny(nm, "valve", "bcv set", "water flow switch", "air-v scr", "automatic air vent", _
                  "hydrant", "hidrant", "siamese", "sprinkler", "pressure gauge", _
                  "gutter drain", "main drain", "inlet fitting", "fitting inlet kolam", _
                  "vacuum fitting suction", "waterco", "paramount sp5000", "gutten drain", _
                  "flexible vacuum head", "telescopic handle", "vacum hose", "vacuum hose", _
                  "leaf rake", "leaf raket", "brush vacum", "lem pvc", "sealtape", "paking karet", _
                  "karet packing", "cutter pipa", "element ppr", "gunting ppr", _
                  "hand pump manual test", "pompa test pressure", "test pump electrical", _
                  "tabung oksigen", "tabung lpg", "regulator las", "regulator gas", _
                  "selang las", "stang las", "travo las", "kedok las", "kaca las", "kawat las", _
                  "siku magnet las", "mesin las", "fc pompa solar", "klem cincin", "kunci pipa") Or _
       HasWord(nm, "mcv") Or HasWord(nm, "tee") Or HasWord(nm, "sock") Or _
       HasWord(nm, "shock") Or HasWord(nm, "dop") Or _
       UCase$(rawSkupLama) = "MEKANIKAL" Or UCase$(rawSkupLama) = "KOLAM RENANG" Then
        ClassifySkupPekerjaan = "MEKANIKAL"
        Exit Function
    End If

    ' --- 6. LAIN-LAIN (Alat kerja umum, APD/K3, support besi umum, cat/thinner, perkakas umum) ---
    ClassifySkupPekerjaan = "LAIN-LAIN"
End Function
