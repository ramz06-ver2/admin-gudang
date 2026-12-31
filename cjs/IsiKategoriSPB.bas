Attribute VB_Name = "IsiKategoriSPB"
Option Explicit

' =============================================================================
' MACRO: IsiKategoriSPBKosong
' Fungsi : Mengisi kolom F ("KATAGORI") yang masih KOSONG pada sheet
'          "Monitoring Atiara" berdasarkan 6 kategori resmi tabel pemilik:
'          OFFICE | ALAT KERJA | MATERIAL BANTU | INSTALASI | ARMATURE | MATERIAL UTAMA
' Aman   : TIDAK menimpa sel kolom F yang sudah berisi nilai.
'          Baris sub-komponen panel dilewati tanpa warna.
'          Baris judul / placeholder / tidak dikenali dibiarkan kosong dan
'          diberi warna latar kuning muda untuk dicek manual.
' =============================================================================

Public Sub IsiKategoriSPBKosong()
    Const SHEET_NAME As String = "Monitoring Atiara"
    Const COL_SPB As Long = 2      ' Kolom B: NO SPB
    Const COL_NAMA As Long = 5     ' Kolom E: NAMA BARANG
    Const COL_KAT As Long = 6      ' Kolom F: KATAGORI
    Const START_ROW As Long = 4

    Dim ws As Worksheet
    Dim lastRow As Long
    Dim r As Long
    Dim lastSpb As String
    Dim curSpb As String
    Dim rawNama As String
    Dim curKat As String
    Dim katBaru As String

    Dim cntOffice As Long, cntAlat As Long, cntBantu As Long
    Dim cntInst As Long, cntArm As Long, cntUtama As Long
    Dim cntSkipPanel As Long, cntReview As Long, cntExisting As Long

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

        curKat = NormalizeText(CStr(ws.Cells(r, COL_KAT).Value))
        If Len(curKat) > 0 Then
            cntExisting = cntExisting + 1
            GoTo NextRow
        End If

        ' Sub-komponen panel di bawah "Bocx Control Panel Set:" sengaja dikosongkan
        If IsPanelSubRow(rawNama) Then
            cntSkipPanel = cntSkipPanel + 1
            GoTo NextRow
        End If

        ' Baris judul / placeholder murni -> biarkan kosong + kuning muda
        If IsHeaderOrPlaceholder(rawNama) Then
            ws.Cells(r, COL_KAT).Interior.Color = RGB(255, 249, 196)
            cntReview = cntReview + 1
            GoTo NextRow
        End If

        katBaru = ClassifySpbItem(lastSpb, rawNama)
        If Len(katBaru) > 0 Then
            ws.Cells(r, COL_KAT).Value = katBaru
            ws.Cells(r, COL_KAT).Interior.ColorIndex = xlNone
            Select Case katBaru
                Case "OFFICE": cntOffice = cntOffice + 1
                Case "ALAT KERJA": cntAlat = cntAlat + 1
                Case "MATERIAL BANTU": cntBantu = cntBantu + 1
                Case "INSTALASI": cntInst = cntInst + 1
                Case "ARMATURE": cntArm = cntArm + 1
                Case "MATERIAL UTAMA": cntUtama = cntUtama + 1
            End Select
        Else
            ws.Cells(r, COL_KAT).Interior.Color = RGB(255, 249, 196)
            cntReview = cntReview + 1
        End If
NextRow:
    Next r

    MsgBox "Selesai mengisi KATAGORI kosong di sheet '" & SHEET_NAME & "'!" & vbCrLf & vbCrLf & _
           "OFFICE         : " & cntOffice & vbCrLf & _
           "ALAT KERJA     : " & cntAlat & vbCrLf & _
           "MATERIAL BANTU : " & cntBantu & vbCrLf & _
           "INSTALASI      : " & cntInst & vbCrLf & _
           "ARMATURE       : " & cntArm & vbCrLf & _
           "MATERIAL UTAMA : " & cntUtama & vbCrLf & _
           "-----------------------------------" & vbCrLf & _
           "Sudah terisi (tidak diubah) : " & cntExisting & vbCrLf & _
           "Sub-komponen panel (dilewati): " & cntSkipPanel & vbCrLf & _
           "Perlu cek manual (kuning)   : " & cntReview, _
           vbInformation, "Isi Kategori SPB"

CleanUp:
    Application.ScreenUpdating = prevScreenUpdating
    Application.EnableEvents = prevEnableEvents
    Application.Calculation = prevCalc
    Exit Sub

ErrHandler:
    MsgBox "Terjadi kesalahan pada baris " & r & ": " & Err.Description, vbCritical, "Isi Kategori SPB"
    Resume CleanUp
End Sub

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

Private Function IsPanelSubRow(ByVal rawNama As String) As Boolean
    Dim nm As String
    nm = LCase$(rawNama)
    Select Case nm
        Case "all material schneider", "timer", "kontraktor", "kontaktor", _
             "overload", "box 50x70x20 power coating", "material support"
            IsPanelSubRow = True
        Case Else
            IsPanelSubRow = False
    End Select
End Function

Private Function IsHeaderOrPlaceholder(ByVal rawNama As String) As Boolean
    Dim nm As String
    nm = LCase$(rawNama)
    Select Case nm
        Case "pekerjaan sprinkler", "fitting fiting", "material bantu", "fc pompa solar"
            IsHeaderOrPlaceholder = True
        Case Else
            IsHeaderOrPlaceholder = False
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

Private Function ClassifySpbItem(ByVal spbNo As String, ByVal rawNama As String) As String
    Dim nm As String
    nm = LCase$(rawNama)

    ' --- 1. OFFICE ---
    If spbNo = "1A" Or nm = "box panel listrik temporary" Then
        ClassifySpbItem = "OFFICE"
        Exit Function
    End If
    If HasAny(nm, "printer", "laptop", "komputer / pc", "meja kerja", "kursi kerja", "mobil operasional", "ac split wall") Then
        ClassifySpbItem = "OFFICE"
        Exit Function
    End If

    ' --- 2. ALAT KERJA ---
    If spbNo = "1B" Or spbNo = "88" Then
        ClassifySpbItem = "ALAT KERJA"
        Exit Function
    End If
    If nm = "semen grouting" Or nm = "damdex" Then
        ClassifySpbItem = "ALAT KERJA"
        Exit Function
    End If

    ' Pengecualian gas las SPB 7 (di contoh Excel masuk MATERIAL BANTU)
    If HasAny(nm, "regulator las", "regulator gas oxygen", "tabung oksigen", "tabung lpg", _
                  "selang las", "stang las karbit") Then
        ClassifySpbItem = "MATERIAL BANTU"
        Exit Function
    End If

    If HasWord(nm, "apar") Or HasWord(nm, "mcb") Or HasWord(nm, "steker") Or _
       HasWord(nm, "gembok") Or HasWord(nm, "obeng") Or HasWord(nm, "palu") Or _
       HasWord(nm, "mesin") Or HasWord(nm, "scaffolding") Or HasWord(nm, "catwalk") Or _
       HasWord(nm, "multitester") Or HasWord(nm, "analizer") Or HasWord(nm, "flaring") Or _
       HasWord(nm, "waterpass") Or HasWord(nm, "borax") Or _
       HasAny(nm, "helm proyek", "sarung tangan", "masker medis", "sepatu boot", "sepatu safety", _
                  "face shield", "kacamata safety", "kain majun", "rantai kecil", "terpal plastik", _
                  "vacuum cleaner", "travo las", "kedok las", "kaca las", "kawat las", _
                  "tangga aluminium", "merger grounding", "merger instalasi", "selang analizer", _
                  "charging valve", "cutter ducting", "cutter pipa", "isi cutter", "element ppr", _
                  "gunting bjls", "gunting ppr", "hand pallet", "hand pump manual test", _
                  "pompa test pressure", "test pump electrical", "cramping tool", "lamp test utp", _
                  "laser level", "laser light pointer", "meteran roll", "termometer laser", _
                  "tang ampere", "tang kombinasi", "tang skun", "track pair", "tackel/cainlock", _
                  "tambang dadung", "webbing sling", "kuas cat", "roll cat", "reffil kuas", _
                  "kunci inggris", "kunci l", "kunci pipa", "kunci ring", "kunci shock", "kunci t", _
                  "pahat beton", "per bending", "bending pipa conduit", "mata bor", "mata coring", _
                  "mata gergaji", "mata gerinda", "mata senai", "siku magnet las", "stang gergaji", _
                  "stang sealent", "senter kepala", "senter led", "roda scaffolding", "roda skafolding", _
                  "main frame", "cross brace", "join frame", "selang air", "kabel las", _
                  "stop kontak outbow", "saklar outbow", "lampu sorot led", "lampu tl8 led") Then
        ClassifySpbItem = "ALAT KERJA"
        Exit Function
    End If

    ' --- 3. MATERIAL UTAMA ---
    If StartsWithAny(nm, "putr", "putm", "transformator", "trafo", "pl-", "pl -", "pp-", "pp -", "pp.", _
                         "sdp-", "pac -", "pac-", "pc-p", "pc -", "p-outdoor", "p.outdoor", "p.ou -", _
                         "capacitor bank", "bocx control panel", "diesel pump", "electric pump", _
                         "jockey pump", "chemical pump", "circulation pump", "swimming pool pump", _
                         "pompa jet", "hydrostar", "hydrostrom", "75079rx", "chemoflo", _
                         "ar 20stp hx mt heat pump", "heat pump", "sand filter", "swim filter", _
                         "s900", "sand silica", "chemical tank", "tangki solar", _
                         "tombak penangkal petir", "skimer kolam") Or _
       nm = "hand pump" Or nm = "skimmer" Or _
       HasAny(nm, "lampu kolam renang", "lampu  kolam renang", "waterco slip fit white low profile", _
                  "paramount sp5000", "gutten drain 2"" astralpool", "flexible vacuum head pro", _
                  "telescopic handle", "waterco premium vacum hose", "flexible vacuum hose", _
                  "leaf rake pro", "leaf raket pro", "brush vacum head pro") Then
        ClassifySpbItem = "MATERIAL UTAMA"
        Exit Function
    End If

    ' --- 4. ARMATURE ---
    If HasAny(nm, "indicator butterfly valve", "test drain valve", "water flow switch", _
                  "air-v scr", "automatic air vent", "ball valve", "check valve", _
                  "floating valve", "gate vale", "gate valve", "gate-v scr", _
                  "bcv set", "ball joint damper", "spigot damper", _
                  "outdoor hydrant box", "indoor box hidrant", "pilar hydrant", "siamese conection", _
                  "pressure gauge", "photocell", "obstruction lamp", _
                  "gutter drain", "main drain", "inlet fitting", "fitting inlet kolam", _
                  "vacuum fitting suction", "pentil pipa ac", "klem cincin") Or _
       HasWord(nm, "mcv") Or nm = "rj 11" Or nm = "rj 45" Then
        ClassifySpbItem = "ARMATURE"
        Exit Function
    End If

    ' --- 5. MATERIAL BANTU ---
    If StartsWithAny(nm, "besi unp", "unp", "besi siku", "siku 30", "siku besi", "plat strip", _
                         "besi longdrat", "besi long drat", "mur longdrat", "mur long drat", _
                         "ring per", "ring plat", "u-bolt", "dyna", "sekrup", "clamp omega", _
                         "clamp copper rod", "klem gantung", "mounting karet", "paking karet", _
                         "karet packing", "thinner cat", "tinner", "cat", "zinkromet", _
                         "wrapping tape", "isolasi listrik", "isolasi kertas", "isolasi rubber", _
                         "isolasi bakar", "insulation tape", "ductape", "lasdop", "sealtape", _
                         "lem ", "armaflex adhesive", "sealant", "resin", "hardener", "benang nilon", _
                         "skun", "vinil skun", "shock skun", "kabel ties", "jointing kabel", _
                         "paku spindel pin", "alluminium foil", "aluminium shape disk", _
                         "fiberglass cloth", "glasswool", "vinyl lem", "vinyl non lem", "freon ac") Or _
       HasWord(nm, "mur") Or nm = "lem" Then
        ClassifySpbItem = "MATERIAL BANTU"
        Exit Function
    End If

    ' --- 6. INSTALASI ---
    If StartsWithAny(nm, "kabel", "pipa", "pvc aw", "elbow", "tee ", "tee-", "reducer", "reduser", _
                         "sock", "sok drat", "shock", "flange", "blind flange", "bushing", "dop ", _
                         "double neple", "plug bs", "water mur", "watermur", _
                         "male thread adaptor", "female thread adaptor", _
                         "cross doos", "inbow doos", "clamp conduit", "fleksibel conduit", _
                         "fisher", "stapping screw", "ducting", "fleksible round duct", _
                         "seng bjls", "spigot shock", "terpal canvas ducting", "bayonet", _
                         "cover angle", "invisible flange", "reinforcement bar", "isolasi pipa", _
                         "busbar grounding", "copper rod") Or _
       nm = "tee" Or nm = "sock" Or nm = "shock" Or nm = "dop" Then
        ClassifySpbItem = "INSTALASI"
        Exit Function
    End If

    ClassifySpbItem = ""
End Function
