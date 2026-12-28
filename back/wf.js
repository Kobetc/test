<%
function writeRequestWorkflowLogEntry(teRequest, sBeginState, sFinishState)
{
	var feLogEntry;
	var sBeginStateValue = "";
	var sFinishStateValue = "";

	sBeginStateValue = String(sBeginState);
	sFinishStateValue = String(sFinishState);

	feLogEntry = teRequest.workflow_log_entrys.AddChild();
	feLogEntry.create_date = Date();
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

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "active";
    curObject.workflow_state = "draft";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "draft");

	return true;
}

function on_approve_execute()
{
	alert("Отправить на согласование");

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "active";
    curObject.workflow_state = "on_approve";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "on_approve");

	return true;
}

function on_cancelled_execute()
{
	alert("Отменить");

    var sBeginState = Trim(String(curObject.workflow_state));
	
    curObject.status_id = "close";
    curObject.workflow_state = "cancelled";
	curObject.workflow_state_name = curObject.get_workflow_state_name(null);

    writeRequestWorkflowLogEntry(curObject, sBeginState, "cancelled");

	return true;
}

function main(){
    if (sWfAction == "draft")
    {
        draft_execute();
    }
    else if (sWfAction == "on_approve")
    {
        on_approve_execute();
    }
    else if (sWfAction == "cancelled")
    {
        on_cancelled_execute();
    }
    else
    {
        throw "Неизвестное действие ДО: " + String(sWfAction);
    }
}

main();
%>
