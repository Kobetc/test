<%

function getBaseUrl() {
    var curHost = undefined;
    var sHostPath = "";

    try {
        curHost = tools_web.get_cur_host(Request);
        sHostPath = Trim(String(tools_web.get_cur_host_path(curHost, Request)));
    } catch (eUrl) {
        sHostPath = "";
    }

    if (sHostPath == "") {
        return "/test_sait";
    }
    if (StrEnds(sHostPath, "/")) {
        sHostPath = StrLeftRange(sHostPath, StrLen(sHostPath) - 1);
    }
    return UrlAppendPath(sHostPath, "test_sait");
}

function getLinkUrl(sObjectKind, iObjectId) {
    var sBase = getBaseUrl();
    var sId = OptInt(iObjectId) != undefined ? String(Int(iObjectId)) : "";

    if (sId == "") {
        return sBase;
    }
    if (sObjectKind == "events") {
        return sBase + "/events?eventId=" + sId;
    }
    if (sObjectKind == "my-requests") {
        return sBase + "/my-requests?requestId=" + sId;
    }
    return sBase;
}

function collectNotifyData(teRequest) {
    var oData = new Object();

    var iEventId
    var sEventName = "";
    var catEvent;

    oData.requestId = OptInt(teRequest.id) != undefined ? String(Int(teRequest.id)) : "";
    oData.requestDate = StrDate(Date(), false);

    iEventId = OptInt(teRequest.object_id);
    if (iEventId != undefined) {
        oData.eventId = String(Int(iEventId));
    } else {
        oData.eventId = "";
    }

    sEventName = Trim(String(teRequest.object_name));
    if (sEventName == "" && iEventId != undefined) {
        catEvent = ArrayOptFirstElem(XQuery("for $e in events where $e/id = " + Int(iEventId) + " return $e"));
        if (catEvent != undefined) {
            sEventName = Trim(String(catEvent.name));
        }
    }
    oData.eventName = sEventName;

    return oData;
}

function htmlEscape(value) {
    var s = "";

    s = String(value);
    s = StrReplace(s, "&", "&amp;");
    s = StrReplace(s, "<", "&lt;");
    s = StrReplace(s, ">", "&gt;");

    return s;
}

function buildNotifyEmail(oNotifyData, iPersonId) {
    var oData = new Object();

    var sRequestUrl = "";
    var sEventUrl = "";
    var sFullname = "";
    var sRequestId = "";
    var sRequestDate = "";
    var sEventName = "";

    var catPerson = ArrayOptFirstElem(XQuery("for $elem in collaborators where $elem/id = " + OptInt(iPersonId, 0) + " return $elem"));
    sFullname = catPerson != undefined ? Trim(String(catPerson.fullname)) : "";

    sRequestId = Trim(String(oNotifyData.GetOptProperty("requestId", "")));
    sRequestDate = Trim(String(oNotifyData.GetOptProperty("requestDate", "")));
    sEventName = Trim(String(oNotifyData.GetOptProperty("eventName", "")));

    sFullname = htmlEscape(sFullname);
    sRequestDate = htmlEscape(sRequestDate);
    sEventName = htmlEscape(sEventName);

    sRequestUrl = getLinkUrl("my-requests", sRequestId);
    sEventUrl = getLinkUrl("events", oNotifyData.GetOptProperty("eventId", ""));

    oData.subject = "Заявка № " + sRequestId + " от " + sRequestDate + " создана";
    oData.body =
        "<html><body>" +
        "<p>Уважаемый, <strong>" + sFullname + "</strong></p>" +
        "<p>Вами была создана заявка <a href=\"" + sRequestUrl + "\">№" + sRequestId + "</a> от " + sRequestDate +
        " на мероприятие, <a href=\"" + sEventUrl + "\">" + sEventName + "</a>.</p>" +
        "</body></html>";

    return oData;
}

function sendEmail(iPersonId, sNotifCode, oData) {
    var bResult = tools.create_notification(sNotifCode, Int(iPersonId), tools.object_to_text(oData, 'json'));
    return bResult;
}

function sendEmailToMany(arrPersonIds, sNotifCode, oNotifyData) {
    var arrSendResult = [];
    var arrClearedPersonIds = [];
    var iPersonId = undefined;
    var bResult = false;
    var oEmail;
    var oResult;

    if (arrPersonIds == undefined) {
        return arrSendResult;
    }

    arrClearedPersonIds = ArraySelect(arrPersonIds, "OptInt(This, 0) != 0");
    arrClearedPersonIds = ArraySelectDistinct(arrClearedPersonIds, "Int(This)");

    for (iPersonId in arrClearedPersonIds) {
        oEmail = buildNotifyEmail(oNotifyData, iPersonId);
        bResult = sendEmail(iPersonId, sNotifCode, oEmail);

        oResult = new Object();
        oResult.personId = String(iPersonId);
        oResult.ok = bResult;

        arrSendResult.push(oResult);
    }

    return arrSendResult;
}

function writeRequestWorkflowLogEntry(teRequest, sBeginState, sFinishState, sActionId)
{
	var feLogEntry;
	var sBeginStateValue = "";
	var sFinishStateValue = "";
	var sActionIdValue = "";

	sActionIdValue = String(sActionId);
	sBeginStateValue = String(sBeginState);
	sFinishStateValue = String(sFinishState);

	feLogEntry = teRequest.workflow_log_entrys.AddChild();
	feLogEntry.create_date = Date();
	feLogEntry.action_id = sActionIdValue;
	feLogEntry.person_id = curUserID;
	feLogEntry.person_fullname = String(curUser.fullname);

	if (sBeginStateValue != "")
	{
		feLogEntry.begin_state = sBeginStateValue;
	}

	feLogEntry.finish_state = sFinishStateValue;
	feLogEntry.submited = 0;
}

function draft_execute()
{
	alert("Создать Черновик");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var oNotifyData;
    var arrSendResult;
    var arrFailed;
    var sFailedList = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "active";
    curObject.workflow_state = "draft";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "draft", sWfAction);

    oNotifyData = collectNotifyData(curObject);

    arrSendResult = sendEmailToMany([curUserID], "TEST_notification", oNotifyData);

    arrFailed = ArraySelect(arrSendResult, "!tools_web.is_true(This.ok)");
    sFailedList = ArrayMerge(arrFailed, "This.personId", ", ");

    if (sFailedList != "") {
        oResult.error = true; 
        oResult.message = "Сообщения пользователям с id: " + sFailedList + ", не удалось отправить";
    }

	return oResult;
}

function on_approve_execute()
{
	alert("Отправить на согласование");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "active";
    curObject.workflow_state = "on_approve";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "on_approve", sWfAction);

	return oResult;
}

function on_cancelled_execute()
{
	alert("Отменить");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "close";
    curObject.workflow_state = "cancelled";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "cancelled", sWfAction);

	return oResult;
}

function on_approve_boss_execute()
{
	alert("Согласовать руководителем");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "active";
    curObject.workflow_state = "approved_boss";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "approved_boss", sWfAction);

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/budgets.js");
	debitBudget(oBudgetOp.teBudget, oBudgetOp.oTransfer);

	return oResult;
}

function on_reject_boss_execute()
{
	alert("Отклонить руководителем");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "close";
    curObject.workflow_state = "rejected";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "rejected", sWfAction);

	return oResult;
}

function on_approve_edu_execute()
{
	alert("Согласовать отделом обучения");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "active";
    curObject.workflow_state = "approved_edu";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "approved_edu", sWfAction);

	return oResult;
}

function on_reject_edu_execute()
{
	alert("Отклонить отделом обучения");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "close";
    curObject.workflow_state = "rejected";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "rejected", sWfAction);

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/budgets.js");
	creditBudget(oBudgetOp.teBudget, oBudgetOp.oTransfer);

	return oResult;
}

function on_pay_execute()
{
	alert("Оплатить обучение");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "active";
    curObject.workflow_state = "paid";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "paid", sWfAction);

	return oResult;
}

function on_start_training_execute()
{
	alert("Начать обучение");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "active";
    curObject.workflow_state = "in_training";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "in_training", sWfAction);

	return oResult;
}

function on_complete_training_execute()
{
	alert("Отметить обучение пройденным");

    var oResult = new Object();
    oResult.error = false;
    oResult.message = "";

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "close";
    curObject.workflow_state = "training_done";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "training_done", sWfAction);

	return oResult;
}

function main() {
    var oExecResult;

    if (sWfAction == "draft")
    {
        oExecResult = draft_execute();
    }
    else if (sWfAction == "on_approve")
    {
        oExecResult = on_approve_execute();
    }
    else if (sWfAction == "cancelled")
    {
        oExecResult = on_cancelled_execute();
    }
    else if (sWfAction == "approve_boss")
    {
        oExecResult = on_approve_boss_execute();
    }
    else if (sWfAction == "reject_boss")
    {
        oExecResult = on_reject_boss_execute();
    }
    else if (sWfAction == "approve_edu")
    {
        oExecResult = on_approve_edu_execute();
    }
    else if (sWfAction == "reject_edu")
    {
        oExecResult = on_reject_edu_execute();
    }
    else if (sWfAction == "pay")
    {
        oExecResult = on_pay_execute();
    }
    else if (sWfAction == "start_training")
    {
        oExecResult = on_start_training_execute();
    }
    else if (sWfAction == "complete_training")
    {
        oExecResult = on_complete_training_execute();
    }
    else
    {
        throw "Неизвестное действие ДО: " + String(sWfAction);
    }

    if (DataType(oExecResult) == "object") {
        if (tools_web.is_true(oExecResult.GetOptProperty("error", false))) {
            ERROR = true;
            ERROR_TEXT = Trim(String(oExecResult.GetOptProperty("message", "")));
        }
    }
}

main();
%>
