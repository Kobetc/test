<%
var sLog = "All Requests";

function dispatch(sAction, data, sRole) {
	EnableLog(sLog, true)

	var result;
	var iUserId;

	iUserId = OptInt(curUserID, 0);
	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/common.js");

	// Все заявки видят только руководитель и наблюдатель.
	if (sRole == "Anonymous")
	{
		throw "Анонимному пользователю доступ запрещен";
	}

	if (sRole != "SubdivisionManager" && sRole != "Observer")
	{
		throw "Раздел всех заявок недоступен для выбранной роли";
	}

	if (!checkCurrentUserRole(iUserId, sRole))
	{
		throw "Выбранная роль недоступна текущему пользователю";
	}

	if (sAction == "getRequestsData") {
		result = getRequestsData(data, sRole);
	}
	else if (sAction == "getRequestData") {
		result = getRequestData(data, sRole);
	}
	else if (sAction == "getRequestFilters") {
		result = getRequestFilters(data, sRole);
	}
	else if (sAction == "exportRequestsExcel") {
		result = exportRequestsExcel(data, sRole);
	}


	EnableLog(sLog, false)

	return result;
}


function getRequestsOrderBy(data)
{
	var sSortField = "";
	var sSortDirection = "";

	sSortField = Trim(String(data.GetOptProperty("sortField", "startDate")));
	sSortDirection = StrLowerCase(Trim(String(data.GetOptProperty("sortDirection", "ASC"))));

	return sSortField + " " + sSortDirection + ", id";
}

function getRequestsFilterSql(data)
{
	var arrName;
	var arrProvider;
	var arrCost;
	var arrStartDate;
	var arrFinishDate;
	var arrCreateDate;
	var arrWorkflowStateName;
	var arrPersonName;
	var sName = "";
	var sProvider = "";
	var sCost = "";
	var sStartDate = "";
	var sFinishDate = "";
	var sCreateDate = "";
	var sWorkflowStateName = "";
	var sPersonName = "";
	var sFilterSql = "";

	arrPersonName = data.GetOptProperty("personName", []);
	arrName = data.GetOptProperty("name", []);
	arrProvider = data.GetOptProperty("provider", []);
	arrCost = data.GetOptProperty("cost", []);
	arrStartDate = data.GetOptProperty("startDate", []);
	arrFinishDate = data.GetOptProperty("finishDate", []);
	arrCreateDate = data.GetOptProperty("createDate", []);
	arrWorkflowStateName = data.GetOptProperty("workflowStateName", []);

	sName = ArrayCount(arrName) == 0 ? "" : ArrayMerge(arrName, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sProvider = ArrayCount(arrProvider) == 0 ? "" : ArrayMerge(arrProvider, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sCost = ArrayCount(arrCost) == 0 ? "" : ArrayMerge(arrCost, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sStartDate = ArrayCount(arrStartDate) == 0 ? "" : ArrayMerge(arrStartDate, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sFinishDate = ArrayCount(arrFinishDate) == 0 ? "" : ArrayMerge(arrFinishDate, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sCreateDate = ArrayCount(arrCreateDate) == 0 ? "" : ArrayMerge(arrCreateDate, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sWorkflowStateName = ArrayCount(arrWorkflowStateName) == 0 ? "" : ArrayMerge(arrWorkflowStateName, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");
	sPersonName = ArrayCount(arrPersonName) == 0 ? "" : ArrayMerge(arrPersonName, "\"N'\"+StrReplace(String(This), \"'\", \"''\")+\"'\"", ",");

	if (sPersonName != "")
		sFilterSql = sFilterSql + " AND cols.fullname IN (" + sPersonName + ") ";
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
	if (sCreateDate != "")
		sFilterSql = sFilterSql + " AND CONVERT(varchar(10), rqs.create_date, 23) IN (" + sCreateDate + ") ";
	if (sWorkflowStateName != "")
		sFilterSql = sFilterSql + " AND rqs.workflow_state_name IN (" + sWorkflowStateName + ") ";

	return sFilterSql;
}

function getRequestsWorkflowLogSelectSql()
{
	return "workflowLog=( \
			SELECT \
				createDate=CONVERT(varchar(19), CAST(wflog.data.value('(create_date)[1]', 'datetimeoffset') AS datetime), 120), \
				personId=wflog.data.value('(person_id)[1]', 'varchar(50)'), \
				personFullname=wflog.data.value('(person_fullname)[1]', 'nvarchar(500)'), \
				beginState=NULLIF(wflog.data.value('(begin_state)[1]', 'varchar(50)'), ''), \
				finishState=wflog.data.value('(finish_state)[1]', 'varchar(50)') \
			FROM request AS rq_wlog \
			CROSS APPLY rq_wlog.data.nodes('request/workflow_log_entrys/workflow_log_entry') AS wflog(data) \
			WHERE rq_wlog.id=rqs.id \
			ORDER BY wflog.data.value('(create_date)[1]', 'datetimeoffset') \
			FOR JSON PATH, INCLUDE_NULL_VALUES \
		)";
}

function getRequestsSelectSql(bWithWorkflowLog)
{
	var sSql;

	sSql = "SELECT \
			total=COUNT(*) OVER(), \
			id=rqs.id, \
			eventId=rqs.object_id, \
			personName=cols.fullname, \
			position_name=cols.position_name, \
			pict_url=cols.pict_url, \
			name=evs.name, \
			provider=evs.education_org_name, \
			cost=evs.cost, \
			startDate=CONVERT(varchar(10), evs.start_date, 23), \
			finishDate=CONVERT(varchar(10), evs.finish_date, 23), \
			createDate=CONVERT(varchar(10), rqs.create_date, 23), \
			workflowState=rqs.workflow_state, \
			workflowStateName=rqs.workflow_state_name, \
			justification=rq.data.value('(request/custom_elems/custom_elem[name=''justification'']/value)[1]', 'nvarchar(max)'), \
			reason=rq.data.value('(request/custom_elems/custom_elem[name=''reason'']/value)[1]', 'nvarchar(max)') ";

	if (bWithWorkflowLog)
	{
		sSql = sSql + ", " + getRequestsWorkflowLogSelectSql();
	}

	return sSql;
}

function getRequestByIdFromSql()
{
	return "FROM requests AS rqs \
		JOIN request AS rq ON rq.id=rqs.id \
		JOIN collaborators AS cols ON cols.id=rqs.person_id \
		JOIN events AS evs ON evs.id=rqs.object_id \
		JOIN education_orgs AS eogs ON eogs.id=evs.education_org_id \
		WHERE \
			eogs.code IN ('TEST_EDU_ORG_1','TEST_EDU_ORG_2','TEST_EDU_ORG_3') ";
}

function getRequestsRoleSql(sRole)
{
	if (String(sRole) == "SubdivisionManager")
	{
		return "AND rqs.person_id IN ( \
			SELECT \
				sub.id \
			FROM collaborators AS me \
			INNER JOIN collaborators AS sub ON sub.id<>me.id \
			LEFT JOIN positions AS subpos ON subpos.id=sub.position_id \
			WHERE \
				me.id=@person_id \
				AND ( \
					sub.position_parent_id=me.position_parent_id \
					OR ( \
						ISNULL(subpos.is_boss,0)=1 \
						AND sub.position_parent_id IN ( \
							SELECT \
								ch.id \
							FROM subdivisions AS ch \
							WHERE \
								ch.parent_object_id=me.position_parent_id \
						) \
					) \
				) \
		) ";
	}

	return "";
}

function getRequestData(data, sRole)
{
	var iPersonId = 0;
	var iRequestId = 0;
	var iRequestPersonId = 0;
	var catRequest;
	var catBoss;

	iRequestId = OptInt(data.GetOptProperty("id", 0), 0);
	if (iRequestId == 0) throw "Заявка не указана";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	catRequest = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @request_id bigint=" + iRequestId + "; \
		" + getRequestsSelectSql(true) + ", \
			personId=rqs.person_id \
		" + getRequestByIdFromSql() + " \
			AND rqs.id=@request_id \
	"));

	if (catRequest == undefined) throw "Заявка не найдена";

	iRequestPersonId = OptInt(catRequest.personId, 0);

	if (String(sRole) == "SubdivisionManager")
	{
		catBoss = getDirectBoss(iRequestPersonId);
		if (catBoss == undefined || OptInt(catBoss.id, 0) != iPersonId) throw "Заявка не найдена";
	}

	return catRequest;
}

function getRequestsData(data, sRole)
{
	var iPersonId = 0;
	var arrRequests;
	var iPage = 1;
	var iPageSize = 10;
	var iOffset = 0;
	var sOrderBy = "";
	var sFilterSql = "";
	var sRoleSql = "";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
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

	sOrderBy = getRequestsOrderBy(data);
	sFilterSql = getRequestsFilterSql(data);
	sRoleSql = getRequestsRoleSql(sRole);

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @offset INT = " + iOffset + "; \
		DECLARE @limit INT = " + iPageSize + "; \
		" + getRequestsSelectSql(true) + " \
		" + getRequestByIdFromSql() + " \
			" + sRoleSql + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
		OFFSET @offset ROWS \
		FETCH NEXT @limit ROWS ONLY \
	"));

	return arrRequests;
}

function getRequestFilters(data, sRole)
{
	var iPersonId = 0;
	var arrRequests;
	var oRequestFilters;
	var sRoleSql = "";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	sRoleSql = getRequestsRoleSql(sRole);

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		" + getRequestsSelectSql(false) + " \
		" + getRequestByIdFromSql() + " \
			" + sRoleSql + " \
	"));

	oRequestFilters = new Object();
	oRequestFilters.personName = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.personName"), "RValue(This.personName)"), "This", "+");
	oRequestFilters.name = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.name"), "RValue(This.name)"), "This", "+");
	oRequestFilters.provider = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.provider"), "RValue(This.provider)"), "This", "+");
	oRequestFilters.cost = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.cost"), "RValue(This.cost)"), "This", "+");
	oRequestFilters.startDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.startDate"), "RValue(This.startDate)"), "This", "+");
	oRequestFilters.finishDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.finishDate"), "RValue(This.finishDate)"), "This", "+");
	oRequestFilters.createDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.createDate"), "RValue(This.createDate)"), "This", "+");
	oRequestFilters.workflowStateName = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.workflowStateName"), "RValue(This.workflowStateName)"), "This", "+");

	return oRequestFilters;
}

function getRequestsExcelRows(data, sRole)
{
	var iPersonId = 0;
	var arrRequests;
	var arrExcelRows;
	var catRequest;
	var oRequest;
	var sOrderBy = "";
	var sFilterSql = "";
	var sRoleSql = "";
	var i;

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	sOrderBy = getRequestsOrderBy(data);
	sFilterSql = getRequestsFilterSql(data);
	sRoleSql = getRequestsRoleSql(sRole);

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		" + getRequestsSelectSql(false) + " \
		" + getRequestByIdFromSql() + " \
			" + sRoleSql + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
	"));

	arrExcelRows = new Array();
	for (i = 0; i < arrRequests.length; i++)
	{
		catRequest = arrRequests[i];
		oRequest = new Object();
		oRequest.personName = RValue(catRequest.personName);
		oRequest.position_name = RValue(catRequest.position_name);
		oRequest.name = RValue(catRequest.name);
		oRequest.provider = RValue(catRequest.provider);
		oRequest.cost = RValue(catRequest.cost);
		oRequest.startDate = RValue(catRequest.startDate);
		oRequest.finishDate = RValue(catRequest.finishDate);
		oRequest.createDate = RValue(catRequest.createDate);
		oRequest.workflowStateName = RValue(catRequest.workflowStateName);
		arrExcelRows.push(oRequest);
	}

	return arrExcelRows;
}

function getRequestsExcelColumns()
{
	var arrExcelColumns;
	var oColumn;

	arrExcelColumns = new Array();

	oColumn = new Object();
	oColumn.key = "personName";
	oColumn.title = "Сотрудник";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "position_name";
	oColumn.title = "Должность";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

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

	oColumn = new Object();
	oColumn.key = "createDate";
	oColumn.title = "Дата подачи";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	oColumn = new Object();
	oColumn.key = "workflowStateName";
	oColumn.title = "Статус";
	oColumn.type = "text";
	arrExcelColumns.push(oColumn);

	return arrExcelColumns;
}

function exportRequestsExcel(data, sRole)
{
	var arrExcelRows;
	var arrExcelColumns;
	var oFile;

	arrExcelRows = getRequestsExcelRows(data, sRole);
	arrExcelColumns = getRequestsExcelColumns();

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/excel.js");
	oFile = exportExcelTable("requests", "Заявки", arrExcelColumns, arrExcelRows);

	return oFile;
}


%>
