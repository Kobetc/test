<%
function dispatch(sAction, data, sRole) {
	EnableLog("Budgets", true)

	var result;
	var iUserId;

	iUserId = OptInt(curUserID, 0);
	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/common.js");

	// Бюджет видят только руководитель и ответственный за обучение.
	if (sRole == "Anonymous")
	{
		throw "Анонимному пользователю доступ запрещен";
	}

	if (sRole != "SubdivisionManager" && sRole != "TrainingResponsible")
	{
		throw "Раздел бюджета недоступен для выбранной роли";
	}

	if (!checkCurrentUserRole(iUserId, sRole))
	{
		throw "Выбранная роль недоступна текущему пользователю";
	}

	if (sAction == "getTransfersData") {
		result = getTransfersData(data, sRole);
	}
	else if (sAction == "getTransferFilters") {
		result = getTransferFilters(data, sRole);
	}
	else if (sAction == "exportTransfersExcel") {
		result = exportTransfersExcel(data, sRole);
	}

	EnableLog("Budgets", false)

	return result;
}

function getTransfersYear()
{
	var dDate;
	var iYear = 0;

	dDate = Date();
	iYear = Year(dDate);

	return iYear;
}

function getTransfersOrderBy(data)
{
	var sSortField = "";
	var sSortDirection = "";

	sSortField = Trim(String(data.GetOptProperty("sortField", "createDate")));
	sSortDirection = StrLowerCase(Trim(String(data.GetOptProperty("sortDirection", "ASC"))));

	return sSortField + " " + sSortDirection + ", requestId";
}

function getTransfersFilterSql(data)
{
	var arrCreateDate;
	var arrOperation;
	var arrSum;
	var arrRequestId;
	var arrRequestCreateDate;
	var arrEventId;
	var arrEventName;
	var arrPersonId;
	var arrPersonFullname;
	var sCreateDate = "";
	var sOperation = "";
	var sSum = "";
	var sRequestId = "";
	var sRequestCreateDate = "";
	var sEventId = "";
	var sEventName = "";
	var sPersonId = "";
	var sPersonFullname = "";
	var sFilterSql = "";

	arrCreateDate = data.GetOptProperty("createDate", []);
	arrOperation = data.GetOptProperty("operation", []);
	arrSum = data.GetOptProperty("sum", []);
	arrRequestId = data.GetOptProperty("requestId", []);
	arrRequestCreateDate = data.GetOptProperty("requestCreateDate", []);
	arrEventId = data.GetOptProperty("eventId", []);
	arrEventName = data.GetOptProperty("eventName", []);
	arrPersonId = data.GetOptProperty("personId", []);
	arrPersonFullname = data.GetOptProperty("personFullname", []);

	sCreateDate = ArrayCount(arrCreateDate) == 0 ? "" : ArrayMerge(arrCreateDate, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sOperation = ArrayCount(arrOperation) == 0 ? "" : ArrayMerge(arrOperation, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sSum = ArrayCount(arrSum) == 0 ? "" : ArrayMerge(arrSum, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sRequestId = ArrayCount(arrRequestId) == 0 ? "" : ArrayMerge(arrRequestId, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sRequestCreateDate = ArrayCount(arrRequestCreateDate) == 0 ? "" : ArrayMerge(arrRequestCreateDate, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sEventId = ArrayCount(arrEventId) == 0 ? "" : ArrayMerge(arrEventId, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sEventName = ArrayCount(arrEventName) == 0 ? "" : ArrayMerge(arrEventName, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sPersonId = ArrayCount(arrPersonId) == 0 ? "" : ArrayMerge(arrPersonId, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sPersonFullname = ArrayCount(arrPersonFullname) == 0 ? "" : ArrayMerge(arrPersonFullname, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");

	if (sCreateDate != "")
		sFilterSql = sFilterSql + " AND CONVERT(varchar(10), CAST(t.data.value('(create_date)[1]', 'datetimeoffset') AS datetime), 23) IN (" + sCreateDate + ") ";
	if (sOperation != "")
		sFilterSql = sFilterSql + " AND t.data.value('(operation)[1]', 'nvarchar(100)') IN (" + sOperation + ") ";
	if (sSum != "")
		sFilterSql = sFilterSql + " AND t.data.value('(sum)[1]', 'float') IN (" + sSum + ") ";
	if (sRequestId != "")
		sFilterSql = sFilterSql + " AND t.data.value('(request_id)[1]', 'bigint') IN (" + sRequestId + ") ";
	if (sRequestCreateDate != "")
		sFilterSql = sFilterSql + " AND CONVERT(varchar(10), rqs.create_date, 23) IN (" + sRequestCreateDate + ") ";
	if (sEventId != "")
		sFilterSql = sFilterSql + " AND t.data.value('(event_id)[1]', 'bigint') IN (" + sEventId + ") ";
	if (sEventName != "")
		sFilterSql = sFilterSql + " AND t.data.value('(event_name)[1]', 'nvarchar(500)') IN (" + sEventName + ") ";
	if (sPersonId != "")
		sFilterSql = sFilterSql + " AND t.data.value('(person_id)[1]', 'bigint') IN (" + sPersonId + ") ";
	if (sPersonFullname != "")
		sFilterSql = sFilterSql + " AND t.data.value('(person_fullname)[1]', 'nvarchar(500)') IN (" + sPersonFullname + ") ";

	return sFilterSql;
}

function getTransfersSelectSql()
{
	return "SELECT \
			total=COUNT(*) OVER(), \
			createDate=CONVERT(varchar(10), CAST(t.data.value('(create_date)[1]', 'datetimeoffset') AS datetime), 23), \
			operation=t.data.value('(operation)[1]', 'nvarchar(100)'), \
			sum=t.data.value('(sum)[1]', 'float'), \
			requestId=t.data.value('(request_id)[1]', 'bigint'), \
			requestCreateDate=CONVERT(varchar(10), rqs.create_date, 23), \
			eventId=t.data.value('(event_id)[1]', 'bigint'), \
			eventName=t.data.value('(event_name)[1]', 'nvarchar(500)'), \
			personId=t.data.value('(person_id)[1]', 'bigint'), \
			personFullname=t.data.value('(person_fullname)[1]', 'nvarchar(500)') ";
}

function getTransfersFromSql()
{
	return "FROM cc_test_budget AS b \
		CROSS APPLY b.data.nodes('cc_test_budget/transfers/transfer') AS t(data) \
		LEFT JOIN requests AS rqs ON rqs.id=t.data.value('(request_id)[1]', 'bigint') \
		WHERE \
			b.id=@budget_id ";
}

function getBudgetBySubdivision(iSubdivisionId, iYear)
{
	var catBudget;

	iSubdivisionId = OptInt(iSubdivisionId, 0);
	if (iSubdivisionId == 0)
	{
		return undefined;
	}

	catBudget = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @subdivision_id bigint=" + iSubdivisionId + "; \
		DECLARE @budget_year int=" + iYear + "; \
		SELECT TOP 1 \
			id=b.id, \
			amount=b.amount, \
			limit=b.limit, \
			subdivision_id=b.subdivision_id, \
			year=b.year \
		FROM cc_test_budgets AS b \
		WHERE \
			b.subdivision_id=@subdivision_id \
			AND b.year=@budget_year \
	"));

	return catBudget;
}

function getRoleBudget(iPersonId, iYear, sRole)
{
	var catBossType;
	var iBossTypeId = 0;
	var catAssign;
	var iSubdivisionId = 0;

	if (String(sRole) != "TrainingResponsible")
	{
		return getPersonBudget(iPersonId, iYear);
	}

	catBossType = ArrayOptFirstElem(XQuery("for $elem in boss_types where $elem/code = 'TEST_education_manager' return $elem/Fields('id')"));
	if (catBossType == undefined)
	{
		return undefined;
	}

	iBossTypeId = OptInt(catBossType.id, 0);
	if (iBossTypeId == 0)
	{
		return undefined;
	}

	catAssign = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @boss_type_id bigint=" + iBossTypeId + "; \
		SELECT TOP 1 \
			object_id=fm.object_id \
		FROM func_managers AS fm \
		WHERE \
			fm.person_id=@person_id \
			AND fm.boss_type_id=@boss_type_id \
			AND fm.catalog=N'subdivision' \
			AND ISNULL(fm.is_finished,0)=0 \
	"));

	if (catAssign == undefined)
	{
		return undefined;
	}

	iSubdivisionId = OptInt(catAssign.object_id, 0);
	return getBudgetBySubdivision(iSubdivisionId, iYear);
}

function getTransfersData(data, sRole)
{
	var iYear = 0;
	var iPersonId = 0;
	var iBudgetId = 0;
	var catBudget;
	var arrTransfers;
	var iPage = 1;
	var iPageSize = 10;
	var iOffset = 0;
	var sOrderBy = "";
	var sFilterSql = "";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0) throw "Текущий сотрудник не определен";

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/common.js");

	iYear = getTransfersYear();
	catBudget = getRoleBudget(iPersonId, iYear, sRole);
	if (catBudget == undefined)
	{
		return new Array();
	}

	iBudgetId = OptInt(catBudget.id, 0);
	if (iBudgetId == 0)
	{
		return new Array();
	}

	iPage = OptInt(data.GetOptProperty("page", 1), 1);
	if (iPage < 1)
	{
		iPage = 1;
	}

	iPageSize = OptInt(data.GetOptProperty("pageSize", 10), 10);
	if (iPageSize < 1)
	{
		iPageSize = 10;
	}

	iOffset = OptInt((Real(iPageSize) * Real(iPage - 1)), 0);

	sOrderBy = getTransfersOrderBy(data);
	sFilterSql = getTransfersFilterSql(data);

	arrTransfers = ArraySelectAll(XQuery("sql:\
		DECLARE @budget_id bigint=" + iBudgetId + "; \
		DECLARE @offset INT = " + iOffset + "; \
		DECLARE @limit INT = " + iPageSize + "; \
		" + getTransfersSelectSql() + " \
		" + getTransfersFromSql() + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
		OFFSET @offset ROWS \
		FETCH NEXT @limit ROWS ONLY \
	"));

	return arrTransfers;
}

function getTransferFilters(data, sRole)
{
	var iYear = 0;
	var iPersonId = 0;
	var iBudgetId = 0;
	var catBudget;
	var arrTransfers;
	var oTransferFilters;

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0) throw "Текущий сотрудник не определен";

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/common.js");

	iYear = getTransfersYear();
	catBudget = getRoleBudget(iPersonId, iYear, sRole);
	if (catBudget == undefined)
	{
		oTransferFilters = new Object();
		oTransferFilters.createDate = new Array();
		oTransferFilters.operation = new Array();
		oTransferFilters.sum = new Array();
		oTransferFilters.requestId = new Array();
		oTransferFilters.requestCreateDate = new Array();
		oTransferFilters.eventId = new Array();
		oTransferFilters.eventName = new Array();
		oTransferFilters.personId = new Array();
		oTransferFilters.personFullname = new Array();
		return oTransferFilters;
	}

	iBudgetId = OptInt(catBudget.id, 0);
	if (iBudgetId == 0)
	{
		oTransferFilters = new Object();
		oTransferFilters.createDate = new Array();
		oTransferFilters.operation = new Array();
		oTransferFilters.sum = new Array();
		oTransferFilters.requestId = new Array();
		oTransferFilters.requestCreateDate = new Array();
		oTransferFilters.eventId = new Array();
		oTransferFilters.eventName = new Array();
		oTransferFilters.personId = new Array();
		oTransferFilters.personFullname = new Array();
		return oTransferFilters;
	}

	arrTransfers = ArraySelectAll(XQuery("sql:\
		DECLARE @budget_id bigint=" + iBudgetId + "; \
		" + getTransfersSelectSql() + " \
		" + getTransfersFromSql() + " \
	"));

	oTransferFilters = new Object();
	oTransferFilters.createDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.createDate"), "RValue(This.createDate)"), "This", "+");
	oTransferFilters.operation = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.operation"), "RValue(This.operation)"), "This", "+");
	oTransferFilters.sum = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.sum"), "RValue(This.sum)"), "This", "+");
	oTransferFilters.requestId = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.requestId"), "RValue(This.requestId)"), "This", "+");
	oTransferFilters.requestCreateDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.requestCreateDate"), "RValue(This.requestCreateDate)"), "This", "+");
	oTransferFilters.eventId = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.eventId"), "RValue(This.eventId)"), "This", "+");
	oTransferFilters.eventName = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.eventName"), "RValue(This.eventName)"), "This", "+");
	oTransferFilters.personId = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.personId"), "RValue(This.personId)"), "This", "+");
	oTransferFilters.personFullname = ArraySort(ArrayExtract(ArraySelectDistinct(arrTransfers, "This.personFullname"), "RValue(This.personFullname)"), "This", "+");

	return oTransferFilters;
}

function getTransfersExcelRows(data, sRole)
{
	var iYear = 0;
	var iPersonId = 0;
	var iBudgetId = 0;
	var catBudget;
	var arrTransfers;
	var arrExcelRows;
	var catTransfer;
	var oTransfer;
	var sOrderBy = "";
	var sFilterSql = "";
	var i;

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0) throw "Текущий сотрудник не определен";

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/common.js");

	iYear = getTransfersYear();
	catBudget = getRoleBudget(iPersonId, iYear, sRole);
	if (catBudget == undefined)
	{
		return new Array();
	}

	iBudgetId = OptInt(catBudget.id, 0);
	if (iBudgetId == 0)
	{
		return new Array();
	}

	sOrderBy = getTransfersOrderBy(data);
	sFilterSql = getTransfersFilterSql(data);

	arrTransfers = ArraySelectAll(XQuery("sql:\
		DECLARE @budget_id bigint=" + iBudgetId + "; \
		" + getTransfersSelectSql() + " \
		" + getTransfersFromSql() + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
	"));

	arrExcelRows = new Array();
	for (i = 0; i < arrTransfers.length; i++)
	{
		catTransfer = arrTransfers[i];
		oTransfer = new Object();
		oTransfer.createDate = RValue(catTransfer.createDate);
		oTransfer.operation = RValue(catTransfer.operation);
		oTransfer.sum = RValue(catTransfer.sum);
		oTransfer.requestId = RValue(catTransfer.requestId);
		oTransfer.requestCreateDate = RValue(catTransfer.requestCreateDate);
		oTransfer.eventId = RValue(catTransfer.eventId);
		oTransfer.eventName = RValue(catTransfer.eventName);
		oTransfer.personId = RValue(catTransfer.personId);
		oTransfer.personFullname = RValue(catTransfer.personFullname);
		arrExcelRows.push(oTransfer);
	}

	return arrExcelRows;
}

function getTransfersExcelColumns()
{
	var arrExcelColumns;
	var oColumn;

	arrExcelColumns = new Array();

	oColumn = new Object();
	oColumn.key = "createDate";
	oColumn.title = "Дата";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "operation";
	oColumn.title = "Операция";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "sum";
	oColumn.title = "Сумма";
	oColumn.type = "number";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "requestId";
	oColumn.title = "id заявки";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "requestCreateDate";
	oColumn.title = "Дата заявки";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "eventId";
	oColumn.title = "id мероприятия";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "eventName";
	oColumn.title = "Мероприятие";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "personId";
	oColumn.title = "Сотрудник";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "personFullname";
	oColumn.title = "Сотрудник согласовавший или отклонивший заявку";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	return arrExcelColumns;
}

function exportTransfersExcel(data, sRole)
{
	var arrExcelRows;
	var arrExcelColumns;
	var oFile;

	arrExcelRows = getTransfersExcelRows(data, sRole);
	arrExcelColumns = getTransfersExcelColumns();

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/excel.js");
	oFile = exportExcelTable("budget_transfers", "Бюджет", arrExcelColumns, arrExcelRows);

	return oFile;
}

function prepareDebitBudget(teBudget, oTransfer)
{
	var rSum;

	rSum = OptReal(oTransfer.sum, 0);
	if (rSum <= 0) throw "Стоимость мероприятия не задана";
	if (OptReal(teBudget.amount, 0) < rSum) throw "Недостаточно остатка бюджета";
}

function prepareCreditBudget(teBudget, oTransfer)
{
	if (OptReal(oTransfer.sum, 0) <= 0) throw "Стоимость мероприятия не задана";
}

function debitBudget(teBudget, oTransfer)
{
	var feRow;
	var rAmount;
	var rSum;

	rSum = OptReal(oTransfer.sum, 0);
	rAmount = OptReal(teBudget.amount, 0);
	teBudget.amount = rAmount - rSum;

	feRow = teBudget.transfers.AddChild();
	feRow.create_date = Date();
	feRow.operation = "Списание";
	feRow.sum = rSum;
	feRow.request_id = OptInt(oTransfer.requestId, 0);
	feRow.event_id = OptInt(oTransfer.eventId, 0);
	feRow.event_name = Trim(String(oTransfer.eventName));
	feRow.person_id = OptInt(oTransfer.personId, 0);
	feRow.person_fullname = Trim(String(oTransfer.personFullname));
}

function creditBudget(teBudget, oTransfer)
{
	var feRow;
	var rAmount;
	var rSum;

	rSum = OptReal(oTransfer.sum, 0);
	rAmount = OptReal(teBudget.amount, 0);
	teBudget.amount = rAmount + rSum;

	feRow = teBudget.transfers.AddChild();
	feRow.create_date = Date();
	feRow.operation = "Возврат";
	feRow.sum = rSum;
	feRow.request_id = OptInt(oTransfer.requestId, 0);
	feRow.event_id = OptInt(oTransfer.eventId, 0);
	feRow.event_name = Trim(String(oTransfer.eventName));
	feRow.person_id = OptInt(oTransfer.personId, 0);
	feRow.person_fullname = Trim(String(oTransfer.personFullname));
}
%>
