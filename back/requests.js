<%
var sLog = "Requests";

function dispatch(sAction, data) {
	EnableLog(sLog, true)

	var result;

	if (sAction == "createRequest") {
		result = createRequest(data);
	}
	else if (sAction == "getRequestData") {
		result = getRequestData(data);
	}
	else if (sAction == "getRequestsData") {
		result = getRequestsData(data);
	}
	else if (sAction == "getRequestFilters") {
		result = getRequestFilters(data);
	}
	else if (sAction == "exportRequestsExcel") {
		result = exportRequestsExcel(data);
	}
	else if (sAction == "updateRequest") {
		result = updateRequest(data);
	}
	else if (sAction == "cancelRequest") {
		result = cancelRequest(data);
	}

	EnableLog(sLog, false)

	return result;
}

function getCollaboratorFullname(iPersonId)
{
	var docPerson;
	var sFullname;

	sFullname = "";
	if (OptInt(iPersonId, 0) > 0)
	{
		docPerson = tools.open_doc(iPersonId);
		if (docPerson != undefined)
		{
			sFullname = String(docPerson.TopElem.fullname);
		}
	}

	return sFullname;
}

function writeRequestWorkflowLogEntry(teRequest, iPersonId, sBeginState, sFinishState)
{
	var feLogEntry;
	var sPersonFullname;

	sBeginState = Trim(String(sBeginState));
	sFinishState = String(sFinishState);
	sPersonFullname = getCollaboratorFullname(iPersonId);

	feLogEntry = teRequest.workflow_log_entrys.AddChild();
	feLogEntry.create_date = Date();
	feLogEntry.person_id = iPersonId;
	feLogEntry.person_fullname = sPersonFullname;
	if (sBeginState != "")
	{
		feLogEntry.begin_state = sBeginState;
	}
	feLogEntry.finish_state = sFinishState;
	feLogEntry.submited = 0;

	teRequest.workflow_state = sFinishState;
	teRequest.workflow_state_name = teRequest.get_workflow_state_name(null);
	teRequest.set_workflow_state_last_date(null);
}

function createRequest(data)
{
	var iEventId = 0;
	var sJustification = "";
	var sWorkflowState = "";
	var iPersonId = 0;
	var catRequestType = undefined;
	var iRequestTypeId = 0;
	var catExistingRequest = undefined;
	var catEvent = undefined;
	var dStartDate;
	var iWorkflowId = 0;
	var docRequest;
	var teRequest;
	var docWorkflow;
	var teWorkflow;
	var docUser;
	var teUser;
	var oWorkflowActionResult;
	var iWorkflowError = 0;
	var oData = new Object();

	iEventId = OptInt(data.GetOptProperty("eventId", 0), 0);
	if (iEventId == 0)
	{
		throw "Мероприятие не указано";
	}

	sJustification = Trim(String(data.GetOptProperty("justification", "")));
	if (sJustification == "")
	{
		throw "Обоснование не указано";
	}

	sWorkflowState = Trim(String(data.GetOptProperty("workflowState", "")));
	if (sWorkflowState != "draft" && sWorkflowState != "on_approve")
	{
		throw "Некорректный этап заявки";
	}

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	catExistingRequest = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @event_id bigint=" + iEventId + "; \
		SELECT \
			id=rqs.id \
		FROM requests AS rqs \
		WHERE \
			rqs.person_id=@person_id \
			AND rqs.object_id=@event_id \
			AND rqs.workflow_state<>'rejected' \
	"));
	if (catExistingRequest != undefined)
	{
		throw "Заявка на это мероприятие уже существует";
	}

	catEvent = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @event_id bigint=" + iEventId + "; \
		SELECT \
			id=evs.id, \
			status_id=evs.status_id, \
			start_date=evs.start_date \
		FROM events AS evs \
		WHERE \
			evs.id=@event_id \
	"));
	if (catEvent == undefined)
	{
		throw "Мероприятие не найдено";
	}

	if (String(catEvent.status_id) != "plan")
	{
		throw "Мероприятие недоступно для заявки";
	}

	dStartDate = OptDate(catEvent.start_date);
	if (dStartDate == undefined || dStartDate <= Date())
	{
		throw "Дата начала мероприятия должна быть больше текущей даты";
	}

	catRequestType = ArrayOptFirstElem(XQuery("sql:\
		SELECT \
			id=rt.id \
		FROM request_types AS rt \
		WHERE \
			rt.code='TEST_paid_training' \
	"));
	if (catRequestType == undefined)
	{
		throw "Тип заявки не найден";
	}

	iRequestTypeId = OptInt(catRequestType.id, 0);

	docRequest = tools.new_doc_by_name("request", false);
	docRequest.BindToDb();
	teRequest = docRequest.TopElem;

	teRequest.person_id = iPersonId;
	tools.common_filling("collaborator", teRequest, iPersonId);
	tools.common_filling("request_type", teRequest, iRequestTypeId);
	teRequest.type = "event";
	teRequest.object_id = iEventId;
	tools.object_filling("event", teRequest, iEventId);
	teRequest.status_id = "active";
	teRequest.custom_elems.ObtainChildByKey("justification").value = sJustification;

	teRequest.status_id = "active";

	if (sWorkflowState == "on_approve")
	{
		// TODO: вызывать действие ДО send, когда действия начнут работать
		// iWorkflowId = OptInt(teRequest.workflow_id, 0);
		// if (iWorkflowId == 0)
		// {
		// 	throw "Документооборот заявки не определен";
		// }
		//
		// docWorkflow = tools.open_doc(iWorkflowId);
		// if (docWorkflow == undefined)
		// {
		// 	throw "Документооборот заявки не определен";
		// }
		//
		// docUser = tools.open_doc(iPersonId);
		// if (docUser == undefined)
		// {
		// 	throw "Текущий сотрудник не определен";
		// }
		//
		// teWorkflow = docWorkflow.TopElem;
		// teUser = docUser.TopElem;
		// curObject = teRequest;
		// curObjectID = docRequest.DocID;
		// curUserID = Int(iPersonId);
		// curUser = teUser;
		//
		// oWorkflowActionResult = tools.workflow_action_process(docRequest, "send", iWorkflowId, teWorkflow, null, true, null, teUser);
		// iWorkflowError = OptInt(oWorkflowActionResult.GetOptProperty("error", 0), 0);
		// if (iWorkflowError != 0)
		// {
		// 	throw "Не удалось отправить заявку на согласование";
		// }

	}

	docRequest.Save();

	if (sWorkflowState == "on_approve")
	{
		writeRequestWorkflowLogEntry(teRequest, iPersonId, String(teRequest.workflow_state), "on_approve");
		docRequest.Save();
	}

	oData.id = String(docRequest.DocID);
	oData.workflowState = String(teRequest.workflow_state);

	return oData;
}

function getRequestsYear()
{
	var dDate;
	var iYear = 0;

	dDate = Date();
	iYear = Year(dDate)+1;

	return iYear;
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
	var sName = "";
	var sProvider = "";
	var sCost = "";
	var sStartDate = "";
	var sFinishDate = "";
	var sCreateDate = "";
	var sWorkflowStateName = "";
	var sFilterSql = "";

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

function getRequestsSelectSql()
{
	return "SELECT \
			total=COUNT(*) OVER(), \
			id=rqs.id, \
			eventId=rqs.object_id, \
			name=evs.name, \
			provider=evs.education_org_name, \
			cost=evs.cost, \
			startDate=CONVERT(varchar(10), evs.start_date, 23), \
			finishDate=CONVERT(varchar(10), evs.finish_date, 23), \
			createDate=CONVERT(varchar(10), rqs.create_date, 23), \
			workflowState=rqs.workflow_state, \
			workflowStateName=rqs.workflow_state_name, \
			justification=rq.data.value('(request/custom_elems/custom_elem[name=''justification'']/value)[1]', 'nvarchar(max)') ";
}

function getRequestsFromSql(iYear)
{
	return "FROM requests AS rqs \
		JOIN request AS rq ON rq.id=rqs.id \
		JOIN events AS evs ON evs.id=rqs.object_id \
		JOIN education_orgs AS eogs ON eogs.id=evs.education_org_id \
		WHERE \
			rqs.person_id=@person_id \
			AND eogs.code IN ('TEST_EDU_ORG_1','TEST_EDU_ORG_2','TEST_EDU_ORG_3') \
			AND (YEAR(evs.start_date)=" + iYear + " OR YEAR(evs.finish_date)=" + iYear + ") ";
}

function getRequestsData(data)
{
	var iYear = 0;
	var iPersonId = 0;
	var arrRequests;
	var iPage = 1;
	var iPageSize = 10;
	var iOffset = 0;
	var sOrderBy = "";
	var sFilterSql = "";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	iYear = getRequestsYear();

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

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @offset INT = " + iOffset + "; \
		DECLARE @limit INT = " + iPageSize + "; \
		" + getRequestsSelectSql() + " \
		" + getRequestsFromSql(iYear) + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
		OFFSET @offset ROWS \
		FETCH NEXT @limit ROWS ONLY \
	"));

	return arrRequests;
}

function getRequestData(data)
{
	var iYear = 0;
	var iPersonId = 0;
	var iRequestId = 0;
	var catRequest;

	iRequestId = OptInt(data.GetOptProperty("id", 0), 0);
	if (iRequestId == 0)
	{
		throw "Заявка не указана";
	}

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	iYear = getRequestsYear();

	catRequest = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @request_id bigint=" + iRequestId + "; \
		" + getRequestsSelectSql() + " \
		" + getRequestsFromSql(iYear) + " \
			AND rqs.id=@request_id \
	"));

	if (catRequest == undefined)
	{
		throw "Заявка не найдена";
	}

	return catRequest;
}

function getRequestFilters(data)
{
	var iYear = 0;
	var iPersonId = 0;
	var arrRequests;
	var oRequestFilters;

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	iYear = getRequestsYear();

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		" + getRequestsSelectSql() + " \
		" + getRequestsFromSql(iYear) + " \
	"));

	oRequestFilters = new Object();
	oRequestFilters.name = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.name"), "RValue(This.name)"), "This", "+");
	oRequestFilters.provider = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.provider"), "RValue(This.provider)"), "This", "+");
	oRequestFilters.cost = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.cost"), "RValue(This.cost)"), "This", "+");
	oRequestFilters.startDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.startDate"), "RValue(This.startDate)"), "This", "+");
	oRequestFilters.finishDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.finishDate"), "RValue(This.finishDate)"), "This", "+");
	oRequestFilters.createDate = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.createDate"), "RValue(This.createDate)"), "This", "+");
	oRequestFilters.workflowStateName = ArraySort(ArrayExtract(ArraySelectDistinct(arrRequests, "This.workflowStateName"), "RValue(This.workflowStateName)"), "This", "+");

	return oRequestFilters;
}

function getRequestsExcelRows(data)
{
	var iYear = 0;
	var iPersonId = 0;
	var arrRequests;
	var arrExcelRows;
	var catRequest;
	var oRequest;
	var sOrderBy = "";
	var sFilterSql = "";
	var i;

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	iYear = getRequestsYear();
	sOrderBy = getRequestsOrderBy(data);
	sFilterSql = getRequestsFilterSql(data);

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		" + getRequestsSelectSql() + " \
		" + getRequestsFromSql(iYear) + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
	"));

	arrExcelRows = new Array();
	for (i = 0; i < arrRequests.length; i++)
	{
		catRequest = arrRequests[i];
		oRequest = new Object();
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

function exportRequestsExcel(data)
{
	var arrExcelRows;
	var arrExcelColumns;
	var oFile;

	arrExcelRows = getRequestsExcelRows(data);
	arrExcelColumns = getRequestsExcelColumns();

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/excel.js");
	oFile = exportExcelTable("requests", "Заявки", arrExcelColumns, arrExcelRows);

	return oFile;
}

function updateRequest(data)
{
	var iRequestId = 0;
	var sJustification = "";
	var sWorkflowState = "";
	var sBeginState = "";
	var iPersonId = 0;
	var iWorkflowId = 0;
	var docRequest;
	var teRequest;
	var docWorkflow;
	var teWorkflow;
	var docUser;
	var teUser;
	var oWorkflowActionResult;
	var iWorkflowError = 0;
	var oData = new Object();

	iRequestId = OptInt(data.GetOptProperty("requestId", 0), 0);
	if (iRequestId == 0)
	{
		throw "Заявка не указана";
	}

	sJustification = Trim(String(data.GetOptProperty("justification", "")));
	if (sJustification == "")
	{
		throw "Обоснование не указано";
	}

	sWorkflowState = Trim(String(data.GetOptProperty("workflowState", "")));
	if (sWorkflowState != "draft" && sWorkflowState != "on_approve")
	{
		throw "Некорректный этап заявки";
	}

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	docRequest = tools.open_doc(iRequestId);
	if (docRequest == undefined)
	{
		throw "Заявка не найдена";
	}

	teRequest = docRequest.TopElem;
	if (OptInt(teRequest.person_id, 0) != iPersonId)
	{
		throw "Заявка не найдена";
	}

	if (String(teRequest.workflow_state) != "draft")
	{
		throw "Редактировать можно только черновик";
	}

	teRequest.custom_elems.ObtainChildByKey("justification").value = sJustification;

	teRequest.status_id = "active";

	if (sWorkflowState == "on_approve")
	{
		// TODO: вызывать действие ДО send, когда действия начнут работать
		// iWorkflowId = OptInt(teRequest.workflow_id, 0);
		// if (iWorkflowId == 0)
		// {
		// 	throw "Документооборот заявки не определен";
		// }
		//
		// docWorkflow = tools.open_doc(iWorkflowId);
		// if (docWorkflow == undefined)
		// {
		// 	throw "Документооборот заявки не определен";
		// }
		//
		// docUser = tools.open_doc(iPersonId);
		// if (docUser == undefined)
		// {
		// 	throw "Текущий сотрудник не определен";
		// }
		//
		// teWorkflow = docWorkflow.TopElem;
		// teUser = docUser.TopElem;
		// curObject = teRequest;
		// curObjectID = docRequest.DocID;
		// curUserID = Int(iPersonId);
		// curUser = teUser;
		//
		// oWorkflowActionResult = tools.workflow_action_process(docRequest, "send", iWorkflowId, teWorkflow, null, true, null, teUser);
		// iWorkflowError = OptInt(oWorkflowActionResult.GetOptProperty("error", 0), 0);
		// if (iWorkflowError != 0)
		// {
		// 	throw "Не удалось отправить заявку на согласование";
		// }

	}

	sBeginState = String(teRequest.workflow_state);
	writeRequestWorkflowLogEntry(teRequest, iPersonId, sBeginState, sWorkflowState);

	docRequest.Save();

	oData.id = String(docRequest.DocID);
	oData.workflowState = String(teRequest.workflow_state);

	return oData;
}

function cancelRequest(data)
{
	var iRequestId = 0;
	var iPersonId = 0;
	var sBeginState = "";
	var iWorkflowId = 0;
	var docRequest;
	var teRequest;
	var docWorkflow;
	var teWorkflow;
	var docUser;
	var teUser;
	var oWorkflowActionResult;
	var iWorkflowError = 0;
	var oData = new Object();

	iRequestId = OptInt(data.GetOptProperty("requestId", 0), 0);
	if (iRequestId == 0)
	{
		throw "Заявка не указана";
	}

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	docRequest = tools.open_doc(iRequestId);
	if (docRequest == undefined)
	{
		throw "Заявка не найдена";
	}

	teRequest = docRequest.TopElem;
	if (OptInt(teRequest.person_id, 0) != iPersonId)
	{
		throw "Заявка не найдена";
	}

	if (String(teRequest.workflow_state) != "draft")
	{
		throw "Отменить можно только черновик";
	}

	// TODO: вызывать действие ДО cancel, когда действия начнут работать
	// iWorkflowId = OptInt(teRequest.workflow_id, 0);
	// if (iWorkflowId == 0)
	// {
	// 	throw "Документооборот заявки не определен";
	// }
	//
	// docWorkflow = tools.open_doc(iWorkflowId);
	// if (docWorkflow == undefined)
	// {
	// 	throw "Документооборот заявки не определен";
	// }
	//
	// docUser = tools.open_doc(iPersonId);
	// if (docUser == undefined)
	// {
	// 	throw "Текущий сотрудник не определен";
	// }
	//
	// teWorkflow = docWorkflow.TopElem;
	// teUser = docUser.TopElem;
	// curObject = teRequest;
	// curObjectID = docRequest.DocID;
	// curUserID = Int(iPersonId);
	// curUser = teUser;
	//
	// oWorkflowActionResult = tools.workflow_action_process(docRequest, "cancel", iWorkflowId, teWorkflow, null, true, null, teUser);
	// iWorkflowError = OptInt(oWorkflowActionResult.GetOptProperty("error", 0), 0);
	// if (iWorkflowError != 0)
	// {
	// 	throw "Не удалось отменить заявку";
	// }

	teRequest.status_id = "active";
	sBeginState = String(teRequest.workflow_state);
	writeRequestWorkflowLogEntry(teRequest, iPersonId, sBeginState, "cancelled");

	docRequest.Save();

	oData.id = String(docRequest.DocID);
	oData.workflowState = String(teRequest.workflow_state);

	return oData;
}
%>
