<%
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

	var sBeginState = Trim(String(curObject.workflow_state));

	curObject.status_id = "active";
	curObject.workflow_state = "draft";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

	writeRequestWorkflowLogEntry(curObject, sBeginState, "draft", sWfAction);
	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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
	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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
	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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
	curObject.custom_elems.ObtainChildByKey("approved_boss").value = curUserID;
	curObject.custom_elems.ObtainChildByKey("approved_boss_date").value = Date();

	debitBudget(oBudgetOp.teBudget, oBudgetOp.oTransfer);

	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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
	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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
	curObject.custom_elems.ObtainChildByKey("approved_edu").value = curUserID;
	curObject.custom_elems.ObtainChildByKey("approved_edu_date").value = Date();
	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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

	creditBudget(oBudgetOp.teBudget, oBudgetOp.oTransfer);

	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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
	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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
	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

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
	notifyUsers(curObject, sWfAction, sBeginState, [curUserID], oResult);

	return oResult;
}

function main() {
	var oExecResult;

	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/notifications.js");
    Server.Execute(AppDirectoryPath() + "/wt/web/test/back/budgets.js");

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
