<%
function createExcelWorkbook()
{
	var oExcel;
	var sError = "";

	oExcel = tools.get_object_assembly("Excel");
	if (OptInt(oExcel.CreateWorkBook(), 0) != 1)
	{
		try
		{
			sError = oExcel.GetError();
		}
		catch (eCreate)
		{
			sError = String(eCreate);
		}
		throw "Не удалось создать книгу Excel: " + sError;
	}

	return oExcel;
}

function getExcelSheet(oExcel, iIndex, sName)
{
	var oSheet;
	var iCount;

	iCount = OptInt(oExcel.WorkSheetsCount, 0);
	if (iIndex < iCount)
	{
		oSheet = oExcel.GetWorksheet(iIndex);
	}
	else
	{
		oSheet = oExcel.AddWorksheet();
	}

	if (oSheet == undefined)
	{
		throw "Лист Excel не определен";
	}

	if (!IsEmptyValue(sName))
	{
		oSheet.Name = sName;
	}

	return oSheet;
}

function getExcelColumnName(iColIdx)
{
	var iNumber;
	var iZeroBased;
	var iDiv;
	var iRemainder;
	var sLetter = "";

	iNumber = OptInt(iColIdx, 0) + 1;
	while (iNumber > 0)
	{
		iZeroBased = iNumber - 1;
		iDiv = OptInt((Real(iZeroBased) / Real(26)), 0);
		iRemainder = iZeroBased - (iDiv * 26);
		sLetter = StrFromCharCode(65 + iRemainder) + sLetter;
		iNumber = iDiv;
	}

	return sLetter;
}

function getExcelCellText(vValue)
{
	if (vValue == undefined || vValue == null)
	{
		return "";
	}

	return Trim(String(vValue));
}

function getExcelColWidth(iChars)
{
	var iWidth;

	iWidth = OptInt(iChars, 0) + 2;
	if (iWidth < 10)
	{
		iWidth = 10;
	}
	if (iWidth > 55)
	{
		iWidth = 55;
	}

	return Real(iWidth);
}

function getExcelMaxLen(iCurrent, sText)
{
	var iLen;

	iLen = StrCharCount(String(sText));
	if (iLen > iCurrent)
	{
		return iLen;
	}

	return iCurrent;
}

function applyExcelBorder(oCell)
{
	oCell.Style.Borders.SetStyle("Thin");
	oCell.Style.Borders.SetColor("#000000");
}

function setExcelHeaderCell(oSheet, sAddress, sValue)
{
	var oCell;

	oCell = oSheet.Cells.GetCell(sAddress);
	oCell.Value = RValue(sValue);
	oCell.Style.FontSize = 10;
	oCell.Style.IsBold = true;
	oCell.Style.HorizontalAlignment = "Center";
	oCell.Style.VerticalAlignment = "Center";
	oCell.Style.IsTextWrapped = true;
	oCell.Style.ForegroundColor = "#D9D9D9";
	applyExcelBorder(oCell);

	return oCell;
}

function setExcelTextCell(oSheet, sAddress, vValue)
{
	var oCell;
	var sText;

	sText = getExcelCellText(vValue);
	oCell = oSheet.Cells.GetCell(sAddress);
	oCell.Value = RValue(sText);
	oCell.Style.FontSize = 10;
	oCell.Style.VerticalAlignment = "Center";
	applyExcelBorder(oCell);

	return sText;
}

function setExcelNumberCell(oSheet, sAddress, vValue)
{
	var oCell;
	var rValue;
	var sRaw = "";
	var sText = "";

	oCell = oSheet.Cells.GetCell(sAddress);
	oCell.Style.FontSize = 10;
	oCell.Style.VerticalAlignment = "Center";
	oCell.Style.HorizontalAlignment = "Right";
	applyExcelBorder(oCell);

	if (vValue == undefined || vValue == null || String(vValue) == "")
	{
		oCell.Value = "";
		return "";
	}

	sRaw = Trim(StrReplace(String(vValue), ",", "."));
	rValue = OptReal(sRaw);
	if (rValue == undefined)
	{
		oCell.Value = RValue(sRaw);
		return sRaw;
	}

	sText = StrReal(rValue, 2);
	oCell.Value = Real(sText);
	try
	{
		oCell.Style.Number = 2;
	}
	catch (eNumber)
	{
	}

	return sText;
}

function setExcelColumnWidth(oSheet, iColIdx, iChars)
{
	oSheet.Cells.SetColumnWidth(Int(iColIdx), getExcelColWidth(iChars));
}

function saveExcelWorkbookToResource(oExcel, sFileName, iPersonId)
{
	var sExt = ".xlsx";
	var sTempUrl;
	var sTempPath;
	var sError = "";
	var docResource;
	var oResult;

	if (IsEmptyValue(sFileName))
	{
		sFileName = "excel_export_" + String(DateToRawSeconds(Date())) + sExt;
	}
	else if (!StrEnds(StrLowerCase(sFileName), ".xlsx"))
	{
		sFileName = sFileName + sExt;
	}

	sTempUrl = ObtainTempFile(sExt);
	sTempPath = UrlToFilePath(sTempUrl);

	if (OptInt(oExcel.SaveAs(sTempPath), 0) != 1)
	{
		try
		{
			sError = oExcel.GetError();
		}
		catch (eSave)
		{
			sError = String(eSave);
		}
		throw "Не удалось сохранить книгу Excel: " + sError;
	}

	docResource = tools.new_doc_by_name("resource", false);
	docResource.BindToDb();
	docResource.TopElem.name = sFileName;
	docResource.TopElem.allow_download = 1;

	if (!IsEmptyValue(iPersonId))
	{
		docResource.TopElem.person_id = Int(iPersonId);
		try
		{
			tools.common_filling("collaborator", docResource.TopElem, iPersonId);
		}
		catch (eFill)
		{
		}
	}

	docResource.TopElem.put_data(sTempUrl);
	docResource.Save();

	try
	{
		DeleteFile(sTempPath);
	}
	catch (eDelete)
	{
	}

	oResult = new Object();
	oResult.file_id = String(docResource.DocID);
	oResult.file_name = sFileName;
	oResult.download_url = "/download_file.html?file_id=" + String(docResource.DocID);

	return oResult;
}

function verifyExcelResource(sFileId, sSheetName, bHasDataRows)
{
	var docResource;
	var sFileUrl;
	var sTempUrl;
	var oExcel;
	var oSheet;
	var sError = "";

	if (IsEmptyValue(sFileId))
	{
		throw "Ресурс Excel не определен";
	}

	docResource = tools.open_doc(sFileId);
	if (docResource == undefined)
	{
		throw "Ресурс Excel не найден";
	}

	sFileUrl = String(docResource.TopElem.file_url);
	sTempUrl = ObtainTempFile(UrlPathSuffix(sFileUrl));
	docResource.TopElem.get_data(sTempUrl);

	oExcel = tools.get_object_assembly("Excel");
	if (OptInt(oExcel.Open(UrlToFilePath(sTempUrl)), 0) != 1)
	{
		try
		{
			sError = oExcel.GetError();
		}
		catch (eOpen)
		{
			sError = String(eOpen);
		}
		throw "Не удалось открыть сохраненный Excel: " + sError;
	}

	if (OptInt(oExcel.WorkSheetsCount, 0) < 1)
	{
		throw "В книге Excel нет листов";
	}

	oSheet = oExcel.GetWorksheet(0);
	if (oSheet == undefined)
	{
		throw "Лист Excel не определен";
	}

	if (!IsEmptyValue(sSheetName) && String(oSheet.Name) != String(sSheetName))
	{
		throw "Имя листа Excel не совпадает";
	}

	if (bHasDataRows && getExcelCellText(oSheet.Cells.GetCell("A2").Value) == "")
	{
		throw "В книге Excel нет строк данных";
	}

	try
	{
		oExcel.Close();
	}
	catch (eClose)
	{
	}

	try
	{
		DeleteFile(UrlToFilePath(sTempUrl));
	}
	catch (eDelete)
	{
	}
}

function exportExcelTable(sFilePrefix, sSheetName, arrColumns, arrRows)
{
	var oExcel;
	var oSheet;
	var oColumn;
	var oRow;
	var arrColLen;
	var iCol;
	var iRow;
	var iExcelRow;
	var sLetter;
	var sAddress;
	var sTitle;
	var sType;
	var sText;
	var vValue;
	var sFileName;
	var oFile;
	var iPersonId;

	if (arrColumns == undefined || ArrayCount(arrColumns) == 0)
	{
		throw "Колонки Excel не определены";
	}

	if (arrRows == undefined)
	{
		arrRows = new Array();
	}

	if (IsEmptyValue(sFilePrefix))
	{
		sFilePrefix = "excel_export";
	}

	if (IsEmptyValue(sSheetName))
	{
		sSheetName = "Лист1";
	}

	oExcel = createExcelWorkbook();
	oSheet = getExcelSheet(oExcel, 0, sSheetName);

	arrColLen = new Array();
	for (iCol = 0; iCol < arrColumns.length; iCol++)
	{
		oColumn = arrColumns[iCol];
		sTitle = getExcelCellText(oColumn.GetOptProperty("title", ""));
		sLetter = getExcelColumnName(iCol);
		setExcelHeaderCell(oSheet, sLetter + "1", sTitle);
		arrColLen.push(StrCharCount(sTitle));
	}

	iExcelRow = 1;
	for (iRow = 0; iRow < arrRows.length; iRow++)
	{
		oRow = arrRows[iRow];
		iExcelRow = iExcelRow + 1;
		for (iCol = 0; iCol < arrColumns.length; iCol++)
		{
			oColumn = arrColumns[iCol];
			sType = String(oColumn.GetOptProperty("type", "text"));
			vValue = oRow.GetOptProperty(oColumn.key, "");
			sLetter = getExcelColumnName(iCol);
			sAddress = sLetter + String(iExcelRow);
			if (sType == "number")
			{
				sText = setExcelNumberCell(oSheet, sAddress, vValue);
			}
			else
			{
				sText = setExcelTextCell(oSheet, sAddress, vValue);
			}
			arrColLen[iCol] = getExcelMaxLen(arrColLen[iCol], sText);
		}
	}

	for (iCol = 0; iCol < arrColumns.length; iCol++)
	{
		setExcelColumnWidth(oSheet, iCol, arrColLen[iCol]);
	}

	iPersonId = OptInt(curUserID, 0);
	sFileName = sFilePrefix + "_" + String(iPersonId) + "_" + String(DateToRawSeconds(Date())) + ".xlsx";
	oFile = saveExcelWorkbookToResource(oExcel, sFileName, iPersonId);
	verifyExcelResource(oFile.file_id, sSheetName, ArrayCount(arrRows) > 0);

	return oFile;
}
%>
