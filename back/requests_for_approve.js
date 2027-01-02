<%
var sLog = "Requests_For_Approve";

function dispatch(sAction, data, sRole) {
	EnableLog(sLog, true)

	var result;
	var iUserId;

	iUserId = OptInt(curUserID, 0);
	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/common.js");

	// Заявки на согласование видят руководитель, ответственный, куратор и наблюдатель.
	if (sRole == "Anonymous")
	{
		throw "Анонимному пользователю доступ запрещен";
	}

	if (sRole != "SubdivisionManager" && sRole != "TrainingResponsible" && sRole != "Curator" && sRole != "Observer")
	{
		throw "Раздел заявок на согласование недоступен для выбранной роли";
	}

	if (!checkCurrentUserRole(iUserId, sRole))
	{
		throw "Выбранная роль недоступна текущему пользователю";
	}

	if (sAction == "getRequestData") {
		result = getRequestData(data, sRole);
	}
	else if (sAction == "getRequestsData") {
		result = getRequestsData(data, sRole);
	}
	else if (sAction == "getRequestFilters") {
		result = getRequestFilters(data, sRole);
	}
	else if (sAction == "exportRequestsExcel") {
		result = exportRequestsExcel(data, sRole);
	}
	else if (sAction == "updateRequest") {
		result = updateRequest(data, sRole);
	}

	EnableLog(sLog, false)

	return result;
}

function getRequestsYear()
{
	var dDate;
	var iYear = 0;

	dDate = Date();
	iYear = Year(dDate);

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

function getWorkflowLogLastApplySql(sFinishState, sAlias)
{
	return "OUTER APPLY ( \
			SELECT TOP 1 \
				fullname=wflog.data.value('(person_fullname)[1]', 'nvarchar(500)'), \
				log_date=CONVERT(varchar(10), CAST(wflog.data.value('(create_date)[1]', 'datetimeoffset') AS datetime), 23) \
			FROM rq.data.nodes('request/workflow_log_entrys/workflow_log_entry') AS wflog(data) \
			WHERE \
				wflog.data.value('(finish_state)[1]', 'varchar(50)')=N'" + sFinishState + "' \
			ORDER BY wflog.data.value('(create_date)[1]', 'datetimeoffset') DESC \
		) AS " + sAlias + " ";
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
			justification=rq.data.value('(request/custom_elems/custom_elem[name=''justification'']/value)[1]', 'nvarchar(max)'), \
			reason=rq.data.value('(request/custom_elems/custom_elem[name=''reason'']/value)[1]', 'nvarchar(max)'), \
			approvedBossFullname=boss_log.fullname, \
			approvedBossDate=boss_log.log_date, \
			approvedEduFullname=edu_log.fullname, \
			approvedEduDate=edu_log.log_date ";
}

function getRequestsFromSql(iYear, sRole)
{
	var sStateSql = "rqs.workflow_state IN (N'on_approve',N'approved_boss',N'approved_edu',N'rejected',N'paid',N'in_training',N'training_done') AND ";

	// Наблюдатель видит все статусы. Куратор — только свои этапы.
	if (String(sRole) == "Observer")
	{
		sStateSql = "";
	}
	else if (String(sRole) == "Curator")
	{
		sStateSql = "rqs.workflow_state IN (N'approved_edu',N'paid',N'in_training',N'training_done') AND ";
	}

	return "FROM requests AS rqs \
		JOIN request AS rq ON rq.id=rqs.id \
		JOIN events AS evs ON evs.id=rqs.object_id \
		JOIN education_orgs AS eogs ON eogs.id=evs.education_org_id \
		" + getWorkflowLogLastApplySql("approved_boss", "boss_log") + " \
		" + getWorkflowLogLastApplySql("approved_edu", "edu_log") + " \
		WHERE \
			" + sStateSql + "eogs.code IN ('TEST_EDU_ORG_1','TEST_EDU_ORG_2','TEST_EDU_ORG_3') \
			AND (YEAR(evs.start_date)=" + iYear + " OR YEAR(evs.finish_date)=" + iYear + ") ";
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

	if (String(sRole) == "TrainingResponsible")
	{
		return "AND @person_id=ISNULL(( \
			SELECT TOP 1 \
				fm.person_id \
			FROM collaborators AS emp \
			INNER JOIN subdivisions AS s0 ON s0.id=emp.position_parent_id \
			LEFT JOIN subdivisions AS s1 ON s1.id=s0.parent_object_id \
			LEFT JOIN subdivisions AS s2 ON s2.id=s1.parent_object_id \
			LEFT JOIN subdivisions AS s3 ON s3.id=s2.parent_object_id \
			INNER JOIN func_managers AS fm ON fm.catalog=N'subdivision' \
				AND fm.boss_type_id=@boss_type_id \
				AND (fm.object_id=s0.id OR fm.object_id=s1.id OR fm.object_id=s2.id OR fm.object_id=s3.id) \
			WHERE \
				emp.id=rqs.person_id \
			ORDER BY \
				CASE \
					WHEN fm.object_id=s0.id THEN 1 \
					WHEN fm.object_id=s1.id THEN 2 \
					WHEN fm.object_id=s2.id THEN 3 \
					ELSE 4 \
				END \
		),( \
			SELECT TOP 1 \
				fm.person_id \
			FROM collaborators AS emp \
			INNER JOIN func_managers AS fm ON fm.object_id=emp.org_id \
				AND fm.catalog=N'org' \
				AND fm.boss_type_id=@boss_type_id \
			WHERE \
				emp.id=rqs.person_id \
		)) ";
	}

	return "";
}

function getRequestsData(data, sRole)
{
	var iYear = 0;
	var iPersonId = 0;
	var iBossTypeId = 0;
	var catBossType;
	var arrRequests;
	var iPage = 1;
	var iPageSize = 10;
	var iOffset = 0;
	var sOrderBy = "";
	var sFilterSql = "";
	var sRoleSql = "";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0) throw "Текущий сотрудник не определен";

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
	sRoleSql = getRequestsRoleSql(sRole);

	if (String(sRole) == "TrainingResponsible")
	{
		catBossType = ArrayOptFirstElem(XQuery("for $elem in boss_types where $elem/code = 'TEST_education_manager' return $elem/Fields('id')"));
		if (catBossType != undefined)
		{
			iBossTypeId = OptInt(catBossType.id, 0);
		}
	}

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @boss_type_id bigint=" + iBossTypeId + "; \
		DECLARE @offset INT = " + iOffset + "; \
		DECLARE @limit INT = " + iPageSize + "; \
		" + getRequestsSelectSql() + " \
		" + getRequestsFromSql(iYear, sRole) + " \
			" + sRoleSql + " \
			" + sFilterSql + " \
		ORDER BY " + sOrderBy + " \
		OFFSET @offset ROWS \
		FETCH NEXT @limit ROWS ONLY \
	"));

	return arrRequests;
}

function getRequestData(data, sRole)
{
	var iYear = 0;
	var iPersonId = 0;
	var iRequestId = 0;
	var iRequestPersonId = 0;
	var catRequest;
	var catBoss;
	var catManager;

	iRequestId = OptInt(data.GetOptProperty("id", 0), 0);
	if (iRequestId == 0) throw "Заявка не указана";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0) throw "Текущий сотрудник не определен";

	iYear = getRequestsYear();

	catRequest = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @request_id bigint=" + iRequestId + "; \
		" + getRequestsSelectSql() + ", \
			personId=rqs.person_id \
		" + getRequestsFromSql(iYear, sRole) + " \
			AND rqs.id=@request_id \
	"));

	if (catRequest == undefined) throw "Заявка не найдена";

	iRequestPersonId = OptInt(catRequest.personId, 0);

	if (String(sRole) == "SubdivisionManager")
	{
		catBoss = getDirectBoss(iRequestPersonId);
		if (catBoss == undefined || OptInt(catBoss.id, 0) != iPersonId) throw "Заявка не найдена";
	}
	else if (String(sRole) == "TrainingResponsible")
	{
		catManager = getEducationManager(iRequestPersonId);
		if (catManager == undefined || OptInt(catManager.id, 0) != iPersonId) throw "Заявка не найдена";
	}

	return catRequest;
}

function getRequestFilters(data, sRole)
{
	var iYear = 0;
	var iPersonId = 0;
	var iBossTypeId = 0;
	var catBossType;
	var arrRequests;
	var oRequestFilters;
	var sRoleSql = "";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0) throw "Текущий сотрудник не определен";

	iYear = getRequestsYear();
	sRoleSql = getRequestsRoleSql(sRole);

	if (String(sRole) == "TrainingResponsible")
	{
		catBossType = ArrayOptFirstElem(XQuery("for $elem in boss_types where $elem/code = 'TEST_education_manager' return $elem/Fields('id')"));
		if (catBossType != undefined)
		{
			iBossTypeId = OptInt(catBossType.id, 0);
		}
	}

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @boss_type_id bigint=" + iBossTypeId + "; \
		" + getRequestsSelectSql() + " \
		" + getRequestsFromSql(iYear, sRole) + " \
			" + sRoleSql + " \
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

function getRequestsExcelRows(data, sRole)
{
	var iYear = 0;
	var iPersonId = 0;
	var iBossTypeId = 0;
	var catBossType;
	var arrRequests;
	var arrExcelRows;
	var catRequest;
	var oRequest;
	var sOrderBy = "";
	var sFilterSql = "";
	var sRoleSql = "";
	var i;

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0) throw "Текущий сотрудник не определен";

	iYear = getRequestsYear();
	sOrderBy = getRequestsOrderBy(data);
	sFilterSql = getRequestsFilterSql(data);
	sRoleSql = getRequestsRoleSql(sRole);

	if (String(sRole) == "TrainingResponsible")
	{
		catBossType = ArrayOptFirstElem(XQuery("for $elem in boss_types where $elem/code = 'TEST_education_manager' return $elem/Fields('id')"));
		if (catBossType != undefined)
		{
			iBossTypeId = OptInt(catBossType.id, 0);
		}
	}

	arrRequests = ArraySelectAll(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @boss_type_id bigint=" + iBossTypeId + "; \
		" + getRequestsSelectSql() + " \
		" + getRequestsFromSql(iYear, sRole) + " \
			" + sRoleSql + " \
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

function updateRequest(data, sRole)
{
	var iRequestId = 0;
	var sWorkflowState = "";
	var sCurrentWorkflowState = "";
	var sWfAction = "";
	var sReason = "";
	var iPersonId = 0;
	var iWorkflowId = 0;
	var oFindRequest;
	var catRequest;
	var oBudgetOp;
	var catBudget;
	var dStartDate;
	var docRequest;
	var teRequest;
	var docWorkflow;
	var teWorkflow;
	var docUser;
	var teUser;
	var oWorkflowActionResult;
	var bWorkflowError = false;
	var sWorkflowErrorMessage = "";
	var oData = new Object();

	iRequestId = OptInt(data.GetOptProperty("requestId", 0), 0);
	if (iRequestId == 0) throw "Заявка не указана";

	sWorkflowState = Trim(String(data.GetOptProperty("workflowState", "")));
	if (sWorkflowState == "") throw "Некорректный этап заявки";

	if (sRole != "SubdivisionManager" && sRole != "TrainingResponsible" && sRole != "Curator") throw "Согласование заявки недоступно для выбранной роли";

	iPersonId = OptInt(curUserID, 0);
	if (iPersonId == 0) throw "Текущий сотрудник не определен";

	oFindRequest = new Object();
	oFindRequest.id = iRequestId;
	catRequest = getRequestData(oFindRequest, sRole);
	oBudgetOp = undefined;

	docRequest = tools.open_doc(iRequestId);
	if (docRequest == undefined) throw "Заявка не найдена";

	teRequest = docRequest.TopElem;
	sCurrentWorkflowState = Trim(String(teRequest.workflow_state));

	if (sCurrentWorkflowState == "on_approve" && sWorkflowState == "approved_boss")
		sWfAction = "approve_boss";
	else if (sCurrentWorkflowState == "on_approve" && sWorkflowState == "rejected")
		sWfAction = "reject_boss";
	else if (sCurrentWorkflowState == "approved_boss" && sWorkflowState == "approved_edu")
		sWfAction = "approve_edu";
	else if (sCurrentWorkflowState == "approved_boss" && sWorkflowState == "rejected")
		sWfAction = "reject_edu";
	else if (sCurrentWorkflowState == "approved_edu" && sWorkflowState == "paid")
		sWfAction = "pay";
	else if (sCurrentWorkflowState == "paid" && sWorkflowState == "in_training")
		sWfAction = "start_training";
	else if (sCurrentWorkflowState == "in_training" && sWorkflowState == "training_done")
		sWfAction = "complete_training";

	if (sWfAction == "") throw "Некорректный этап заявки";

	if ((sWfAction == "approve_boss" || sWfAction == "reject_boss") && sRole != "SubdivisionManager") throw "Действие недоступно для выбранной роли";
	if ((sWfAction == "approve_edu" || sWfAction == "reject_edu") && sRole != "TrainingResponsible") throw "Действие недоступно для выбранной роли";
	if ((sWfAction == "pay" || sWfAction == "start_training" || sWfAction == "complete_training") && sRole != "Curator") throw "Действие недоступно для выбранной роли";

	sReason = Trim(String(data.GetOptProperty("reason", "")));
	if (sWfAction == "reject_boss" || sWfAction == "reject_edu")
	{
		if (sReason == "") throw "Причина отказа не указана";
		teRequest.custom_elems.ObtainChildByKey("reason").value = sReason;
	}

	iWorkflowId = OptInt(teRequest.workflow_id, 0);
	if (iWorkflowId == 0) throw "Документооборот заявки не определен";

	docWorkflow = tools.open_doc(iWorkflowId);
	if (docWorkflow == undefined) throw "Документооборот заявки не определен";

	docUser = tools.open_doc(iPersonId);
	if (docUser == undefined) throw "Текущий сотрудник не определен";

	teWorkflow = docWorkflow.TopElem;
	teUser = docUser.TopElem;
	curObject = teRequest;
	curObjectID = docRequest.DocID;
	curUserID = Int(iPersonId);
	curUser = teUser;

	if (sWfAction == "approve_boss" || sWfAction == "reject_edu")
	{
		Server.Execute(AppDirectoryPath() + "/wt/web/test/back/common.js");
		Server.Execute(AppDirectoryPath() + "/wt/web/test/back/budgets.js");

		dStartDate = OptDate(catRequest.startDate);
		if (dStartDate == undefined) throw "Дата начала мероприятия не определена";

		catBudget = getPersonBudget(teRequest.person_id, Year(dStartDate));
		if (catBudget == undefined) throw "Бюджет подразделения не определен";

		oBudgetOp = new Object();
		oBudgetOp.docBudget = tools.open_doc(catBudget.id);
		if (oBudgetOp.docBudget == undefined) throw "Бюджет подразделения не определен";

		oBudgetOp.teBudget = oBudgetOp.docBudget.TopElem;
		oBudgetOp.oTransfer = new Object();
		oBudgetOp.oTransfer.requestId = OptInt(teRequest.id, 0);
		oBudgetOp.oTransfer.eventId = OptInt(catRequest.eventId, 0);
		oBudgetOp.oTransfer.eventName = Trim(String(catRequest.name));
		oBudgetOp.oTransfer.personId = OptInt(curUserID, 0);
		oBudgetOp.oTransfer.personFullname = Trim(String(curUser.fullname));
		oBudgetOp.oTransfer.sum = OptReal(catRequest.cost, 0);

		if (sWfAction == "approve_boss")
		{
			prepareDebitBudget(oBudgetOp.teBudget, oBudgetOp.oTransfer);
		}
		else
		{
			prepareCreditBudget(oBudgetOp.teBudget, oBudgetOp.oTransfer);
		}
	}

	oWorkflowActionResult = tools.workflow_action_process(docRequest, sWfAction, iWorkflowId, teWorkflow, null, true, null, teUser);

	bWorkflowError = tools_web.is_true(oWorkflowActionResult.GetOptProperty("error", false));
	sWorkflowErrorMessage = Trim(String(oWorkflowActionResult.GetOptProperty("error_text", "")));

	docRequest.Save();
	if (!bWorkflowError && oBudgetOp != undefined)
	{
		oBudgetOp.docBudget.Save();
	}

	oData.id = String(docRequest.DocID);
	oData.workflowState = String(teRequest.workflow_state);
	oData.error = bWorkflowError;
	oData.message = sWorkflowErrorMessage;

	return oData;
}
%>
