<%
var sLog = "Events";

function dispatch(sAction, data) {
	EnableLog(sLog, true)

	var result;

	if (sAction == "getAvailableEventData") {
		result = getAvailableEventData(data);
	}
	else if (sAction == "getAvailableEventsData") {
		result = getAvailableEventsData(data);
	}
	else if (sAction == "getAvailableEventFilters") {
		result = getAvailableEventFilters(data);
	}
	else if (sAction == "exportAvailableEventsExcel") {
		result = exportAvailableEventsExcel(data);
	}

	EnableLog(sLog, false)

	return result;
}

function getPersonSubdivisionPath(iPersonId)
{
	var catCollaborator;
	var iSubdivisionId;
	var arrSubdivisionRows;
	var arrSubdivisionPath;
	var catSubdivisionRow;
	var oSubdivisionNode;
	var i;

	iPersonId = OptInt(iPersonId);
	if (iPersonId == undefined)
	{
		throw "Текущий сотрудник не определен";
	}

	catCollaborator = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		SELECT \
			position_parent_id=c.position_parent_id \
		FROM collaborators AS c \
		WHERE \
			c.id=@person_id \
	"));

	if (catCollaborator == undefined)
	{
		throw "Текущий сотрудник не определен";
	}

	iSubdivisionId = OptInt(catCollaborator.position_parent_id);
	if (iSubdivisionId == undefined)
	{
		throw "Подразделение сотрудника не определено";
	}

	arrSubdivisionRows = ArraySelectAll(XQuery("sql:\
		DECLARE @subdivision_id bigint=" + iSubdivisionId + "; \
		WITH tree (id, parent_object_id, level) AS ( \
			SELECT \
				id, \
				parent_object_id, \
				1 \
			FROM subdivisions \
			WHERE \
				id=@subdivision_id \
			UNION ALL \
			SELECT \
				s.id, \
				s.parent_object_id, \
				tree.level+1 \
			FROM subdivisions AS s \
			INNER JOIN tree ON s.id=tree.parent_object_id \
		) \
		SELECT \
			id=tree.id, \
			level=tree.level \
		FROM tree \
		ORDER BY tree.level DESC \
	"));

	if (ArrayOptFirstElem(arrSubdivisionRows) == undefined)
	{
		throw "Подразделение сотрудника не определено";
	}

	arrSubdivisionPath = new Array();
	for (i = 0; i < arrSubdivisionRows.length; i++)
	{
		catSubdivisionRow = arrSubdivisionRows[i];
		oSubdivisionNode = new Object();
		oSubdivisionNode.id = OptInt(catSubdivisionRow.id);
		oSubdivisionNode.index = i + 1;
		arrSubdivisionPath.push(oSubdivisionNode);
	}

	return arrSubdivisionPath;
}

function getAvailableEventsYear()
{
	var iPersonId = 0;
	var iSubdivisionId = 0;
	var iYear = 0;
	var dDate;
	var arrSubdivisionPath;
	var catBudgetSubdivision;
	var catBudget;

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	arrSubdivisionPath = getPersonSubdivisionPath(iPersonId);
	catBudgetSubdivision = ArrayOptFind(arrSubdivisionPath, "This.index==2");
	if (catBudgetSubdivision == undefined)
	{
		catBudgetSubdivision = ArrayOptFind(arrSubdivisionPath, "This.index==1");
	}
	if (catBudgetSubdivision == undefined)
	{
		throw "Подразделение бюджета не определено";
	}

	iSubdivisionId = catBudgetSubdivision.id;

	dDate = Date();
	iYear = Year(dDate)+1;

	catBudget = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @subdivision_id bigint=" + iSubdivisionId + "; \
		DECLARE @budget_year int=" + iYear + "; \
		SELECT \
			id=b.id \
		FROM cc_test_budgets AS b \
		WHERE \
			b.subdivision_id=@subdivision_id \
			AND b.year=@budget_year \
			AND b.amount>0 \
			AND b.limit>0 \
	"));

	if (catBudget == undefined)
	{
		throw "Бюджет подразделения не определен";
	}

	return iYear;
}

function getAvailableEventsOrderBy(data)
{
	var sSortField = "";
	var sSortDirection = "";

	sSortField = Trim(String(data.GetOptProperty("sortField", "startDate")));
	sSortDirection = StrLowerCase(Trim(String(data.GetOptProperty("sortDirection", "ASC"))));

	return sSortField + " " + sSortDirection + ", id";
}

function getAvailableEventsFilterSql(data)
{
	var arrName;
	var arrProvider;
	var arrCost;
	var arrStartDate;
	var arrFinishDate;
	var sName = "";
	var sProvider = "";
	var sCost = "";
	var sStartDate = "";
	var sFinishDate = "";
	var sFilterSql = "";

	arrName = data.GetOptProperty("name", []);
	arrProvider = data.GetOptProperty("provider", []);
	arrCost = data.GetOptProperty("cost", []);
	arrStartDate = data.GetOptProperty("startDate", []);
	arrFinishDate = data.GetOptProperty("finishDate", []);

	sName = ArrayCount(arrName) == 0 ? "" : ArrayMerge(arrName, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sProvider = ArrayCount(arrProvider) == 0 ? "" : ArrayMerge(arrProvider, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sCost = ArrayCount(arrCost) == 0 ? "" : ArrayMerge(arrCost, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sStartDate = ArrayCount(arrStartDate) == 0 ? "" : ArrayMerge(arrStartDate, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sFinishDate = ArrayCount(arrFinishDate) == 0 ? "" : ArrayMerge(arrFinishDate, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");

	if (sName != "")
		sFilterSql = sFilterSql + " AND evs.name IN (" + sName + ") ";
	if (sProvider != "")
		sFilterSql = sFilterSql + " AND evs.education_org_name IN (" + sProvider + ") ";
	if (sCost != "")
		sFilterSql = sFilterSql + " AND evs.cost IN (" + sCost + ") ";
	if (sStartDate != "")
		sFilterSql = sFilterSql + " AND CONVERT(varchar(10), evs.start_date, 23) IN (" + sStartDate + ") ";
	if (sFinishDate != "")
		sFilterSql = sFilterSql + " AND CONVERT(varchar(10), evs.finish_date, 23) IN (" + sFinishDate + ") ";

	return sFilterSql;
}

function getAvailableEventsSelectSql()
{
	return "SELECT \
			total=COUNT(*) OVER(), \
			id=evs.id, \
			name=evs.name, \
			provider=evs.education_org_name, \
			cost=evs.cost, \
			startDate=CONVERT(varchar(10), evs.start_date, 23), \
			finishDate=CONVERT(varchar(10), evs.finish_date, 23), \
			status=evs.status_id ";
}

function getAvailableEventsFromSql(iYear)
{
	return "FROM events AS evs \
		JOIN education_orgs AS eogs ON eogs.id=evs.education_org_id \
		WHERE \
			eogs.code IN ('TEST_EDU_ORG_1','TEST_EDU_ORG_2','TEST_EDU_ORG_3') \
			AND evs.status_id='plan' \
			AND (YEAR(evs.start_date)=" + iYear + " OR YEAR(evs.finish_date)=" + iYear + ") ";
}

function getAvailableEventsData(data)
{
	var iYear = 0;
	var iPersonId = 0;
	var arrAvailableEvents;
	var iPage = 1;
	var iPageSize = 10;
	var iOffset = 0;
	var sOrderBy = "";
	var sFilterSql = "";
	var sFromSql = "";

	iYear = getAvailableEventsYear();
	iPersonId = OptInt(curUserID, 0);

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

	sOrderBy = getAvailableEventsOrderBy(data);
	sFilterSql = getAvailableEventsFilterSql(data);
	sFromSql = StrReplace(getAvailableEventsFromSql(iYear), "WHERE", "LEFT JOIN person_requests AS prqs ON prqs.object_id=evs.id \
		WHERE");

	arrAvailableEvents = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @offset INT = " + iOffset + "; \
		DECLARE @limit INT = " + iPageSize + "; \
		WITH person_requests AS ( \
			SELECT \
				object_id=rqs.object_id, \
				existRequestId=rqs.id \
			FROM requests AS rqs \
			WHERE \
				rqs.person_id=@person_id \
				AND rqs.workflow_state<>'rejected' \
		) \
		" + getAvailableEventsSelectSql() + ", \
			existRequestId=prqs.existRequestId \
		" + sFromSql + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
		OFFSET @offset ROWS \
		FETCH NEXT @limit ROWS ONLY \
	"));
	
	return arrAvailableEvents;
}

function getAvailableEventData(data)
{
	var iYear = 0;
	var iPersonId = 0;
	var iEventId = 0;
	var catEvent;
	var sFromSql = "";

	iEventId = OptInt(data.GetOptProperty("id", 0), 0);
	if (iEventId == 0)
	{
		throw "Мероприятие не указано";
	}

	iYear = getAvailableEventsYear();
	iPersonId = OptInt(curUserID, 0);

	sFromSql = StrReplace(getAvailableEventsFromSql(iYear), "WHERE", "LEFT JOIN person_requests AS prqs ON prqs.object_id=evs.id \
		WHERE");

	catEvent = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @event_id bigint=" + iEventId + "; \
		WITH person_requests AS ( \
			SELECT \
				object_id=rqs.object_id, \
				existRequestId=rqs.id \
			FROM requests AS rqs \
			WHERE \
				rqs.person_id=@person_id \
				AND rqs.workflow_state<>'rejected' \
		) \
		" + getAvailableEventsSelectSql() + ", \
			existRequestId=prqs.existRequestId \
		" + sFromSql + " \
			AND evs.id=@event_id \
	"));

	if (catEvent == undefined)
	{
		throw "Мероприятие не найдено";
	}

	return catEvent;
}

function getAvailableEventsExcelRows(data)
{
	var iYear = 0;
	var arrAvailableEvents;
	var arrExcelRows;
	var catEvent;
	var oEvent;
	var sOrderBy = "";
	var sFilterSql = "";
	var i;

	iYear = getAvailableEventsYear();
	sOrderBy = getAvailableEventsOrderBy(data);
	sFilterSql = getAvailableEventsFilterSql(data);

	arrAvailableEvents = ArraySelectAll(XQuery("sql:\
		" + getAvailableEventsSelectSql() + " \
		" + getAvailableEventsFromSql(iYear) + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
	"));

	arrExcelRows = new Array();
	for (i = 0; i < arrAvailableEvents.length; i++)
	{
		catEvent = arrAvailableEvents[i];
		oEvent = new Object();
		oEvent.name = RValue(catEvent.name);
		oEvent.provider = RValue(catEvent.provider);
		oEvent.cost = RValue(catEvent.cost);
		oEvent.startDate = RValue(catEvent.startDate);
		oEvent.finishDate = RValue(catEvent.finishDate);
		arrExcelRows.push(oEvent);
	}

	return arrExcelRows;
}

function getAvailableEventsExcelColumns()
{
	var arrExcelColumns;
	var oColumn;

	arrExcelColumns = new Array();

	oColumn = new Object();
	oColumn.key = "name";
	oColumn.title = "Название";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "provider";
	oColumn.title = "Провайдер";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "cost";
	oColumn.title = "Стоимость";
	oColumn.type = "number";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "startDate";
	oColumn.title = "Дата начала";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "finishDate";
	oColumn.title = "Дата окончания";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	return arrExcelColumns;
}

function exportAvailableEventsExcel(data)
{
	var arrExcelRows;
	var arrExcelColumns;
	var oFile;

	arrExcelRows = getAvailableEventsExcelRows(data);
	arrExcelColumns = getAvailableEventsExcelColumns();

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/excel.js");
	oFile = exportExcelTable("available_events", "Мероприятия", arrExcelColumns, arrExcelRows);

	return oFile;
}

function getAvailableEventFilters(data)
{
	var iYear = 0;
	var arrAvailableEvents;
	var oAvailableEventFilters;

	iYear = getAvailableEventsYear();

	arrAvailableEvents = ArraySelectAll(XQuery("sql:\
		" + getAvailableEventsSelectSql() + " \
		" + getAvailableEventsFromSql(iYear) + " \
	"));

	oAvailableEventFilters = new Object();
	oAvailableEventFilters.name = ArraySort(ArrayExtract(ArraySelectDistinct(arrAvailableEvents, "This.name"), "RValue(This.name)"), "This", "+");
	oAvailableEventFilters.provider = ArraySort(ArrayExtract(ArraySelectDistinct(arrAvailableEvents, "This.provider"), "RValue(This.provider)"), "This", "+");
	oAvailableEventFilters.cost = ArraySort(ArrayExtract(ArraySelectDistinct(arrAvailableEvents, "This.cost"), "RValue(This.cost)"), "This", "+");
	oAvailableEventFilters.startDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrAvailableEvents, "This.startDate"), "RValue(This.startDate)"), "This", "+");
	oAvailableEventFilters.finishDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrAvailableEvents, "This.finishDate"), "RValue(This.finishDate)"), "This", "+");

	return oAvailableEventFilters;
}
%>