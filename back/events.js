<%
var sLog = "Events";

function dispatch(sAction, data) {
	EnableLog(sLog, true)

	var result;

	if (sAction == "getAvailableEventsData") {
		result = getAvailableEventsData(data);
	}
	else if (sAction == "getAvailableEventFilters") {
		result = getAvailableEventFilters(data);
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
	iYear = Year(dDate) + 1;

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

function getAvailableEventsData(data)
{
	var iYear = 0;
	var arrAvailableEvents;
	var iPage = 1;
	var iPageSize = 10;
	var iOffset = 0;
	var sSortField = "";
	var sSortDirection = "";
	var sOrderBy = "";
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

	iYear = getAvailableEventsYear();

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

	sSortField = Trim(String(data.GetOptProperty("sortField", "startDate")));
	sSortDirection = StrLowerCase(Trim(String(data.GetOptProperty("sortDirection", "ASC"))));

	sOrderBy = sSortField + " " + sSortDirection + ", id";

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
		sFilterSql = sFilterSql + " AND ev.name IN (" + sName + ") ";
	if (sProvider != "")
		sFilterSql = sFilterSql + " AND ev.education_org_name IN (" + sProvider + ") ";
	if (sCost != "")
		sFilterSql = sFilterSql + " AND ev.cost IN (" + sCost + ") ";
	if (sStartDate != "")
		sFilterSql = sFilterSql + " AND CONVERT(varchar(10), ev.start_date, 23) IN (" + sStartDate + ") ";
	if (sFinishDate != "")
		sFilterSql = sFilterSql + " AND CONVERT(varchar(10), ev.finish_date, 23) IN (" + sFinishDate + ") ";

	arrAvailableEvents = ArraySelectAll(XQuery("sql:\
		DECLARE @event_year int=" + iYear + "; \
		DECLARE @offset INT = " + iOffset + "; \
		DECLARE @limit INT = " + iPageSize + "; \
		SELECT \
			total=COUNT(*) OVER(), \
			id=ev.id, \
			name=ev.name, \
			provider=ev.education_org_name, \
			cost=ev.cost, \
			startDate=CONVERT(varchar(10), ev.start_date, 23), \
			finishDate=CONVERT(varchar(10), ev.finish_date, 23) \
		FROM events AS ev \
		JOIN education_orgs AS eo ON eo.id=ev.education_org_id \
		WHERE \
			eo.code IN ('TEST_EDU_ORG_1','TEST_EDU_ORG_2','TEST_EDU_ORG_3') \
			AND (YEAR(ev.start_date)=@event_year OR YEAR(ev.finish_date)=@event_year) \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
		OFFSET @offset ROWS \
		FETCH NEXT @limit ROWS ONLY \
	"));

	
	return arrAvailableEvents;
}

function getAvailableEventFilters(data)
{
	var iYear = 0;
	var arrAvailableEvents;
	var oAvailableEventFilters;

	iYear = getAvailableEventsYear();

	arrAvailableEvents = ArraySelectAll(XQuery("sql:\
		DECLARE @event_year int=" + iYear + "; \
		SELECT \
			name=ev.name, \
			provider=ev.education_org_name, \
			cost=ev.cost, \
			startDate=CONVERT(varchar(10), ev.start_date, 23), \
			finishDate=CONVERT(varchar(10), ev.finish_date, 23) \
		FROM events AS ev \
		JOIN education_orgs AS eo ON eo.id=ev.education_org_id \
		WHERE \
			eo.code IN ('TEST_EDU_ORG_1','TEST_EDU_ORG_2','TEST_EDU_ORG_3') \
			AND (YEAR(ev.start_date)=@event_year OR YEAR(ev.finish_date)=@event_year) \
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
