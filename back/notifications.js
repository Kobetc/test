<%
function getNotifyBaseUrl()
{
	var curHost = undefined;
	var sHostPath = "";

	try
	{
		curHost = tools_web.get_cur_host(Request);
		sHostPath = Trim(String(tools_web.get_cur_host_path(curHost, Request)));
	}
	catch (eUrl)
	{
		sHostPath = "";
	}

	if (sHostPath == "")
	{
		return "/test_sait";
	}
	if (StrEnds(sHostPath, "/"))
	{
		sHostPath = StrLeftRange(sHostPath, StrLen(sHostPath) - 1);
	}
	return UrlAppendPath(sHostPath, "test_sait");
}

function getNotifyLinkUrl(sObjectKind, iObjectId)
{
	var sBase = getNotifyBaseUrl();
	var sId = OptInt(iObjectId) != undefined ? String(Int(iObjectId)) : "";

	if (sId == "")
	{
		return sBase;
	}
	if (sObjectKind == "events")
	{
		return sBase + "/events?eventId=" + sId;
	}
	if (sObjectKind == "my-requests")
	{
		return sBase + "/my-requests?requestId=" + sId;
	}
	if (sObjectKind == "requests-for-approve")
	{
		return sBase + "/requests-for-approve?requestId=" + sId;
	}
	return sBase;
}

function getNotifyLinkKind(sAction)
{
	if (sAction == "draft" || sAction == "on_approve" || sAction == "cancelled")
	{
		return "my-requests";
	}
	return "requests-for-approve";
}

function getNotifyTexts(sAction, sBeginState)
{
	var oTexts = new Object();

	oTexts.subjectTail = "изменена";
	oTexts.bodyStart = "Вами выполнено действие по заявке";
	oTexts.withApplicant = false;

	if (sAction == "draft")
	{
		if (sBeginState == "draft")
		{
			oTexts.subjectTail = "сохранена";
			oTexts.bodyStart = "Вами сохранён черновик заявки";
		}
		else
		{
			oTexts.subjectTail = "создана";
			oTexts.bodyStart = "Вами создан черновик заявки";
		}
	}
	else if (sAction == "on_approve")
	{
		oTexts.subjectTail = "отправлена на согласование";
		oTexts.bodyStart = "Вами отправлена на согласование заявка";
	}
	else if (sAction == "cancelled")
	{
		oTexts.subjectTail = "отменена";
		oTexts.bodyStart = "Вами отменена заявка";
	}
	else if (sAction == "approve_boss")
	{
		oTexts.subjectTail = "согласована руководителем";
		oTexts.bodyStart = "Вами согласована заявка";
		oTexts.withApplicant = true;
	}
	else if (sAction == "reject_boss")
	{
		oTexts.subjectTail = "отклонена руководителем";
		oTexts.bodyStart = "Вами отклонена заявка";
		oTexts.withApplicant = true;
	}
	else if (sAction == "approve_edu")
	{
		oTexts.subjectTail = "согласована отделом обучения";
		oTexts.bodyStart = "Вами согласована заявка";
		oTexts.withApplicant = true;
	}
	else if (sAction == "reject_edu")
	{
		oTexts.subjectTail = "отклонена отделом обучения";
		oTexts.bodyStart = "Вами отклонена заявка";
		oTexts.withApplicant = true;
	}
	else if (sAction == "pay")
	{
		oTexts.subjectTail = "отмечена как оплаченная";
		oTexts.bodyStart = "Вами отмечена оплата заявки";
		oTexts.withApplicant = true;
	}
	else if (sAction == "start_training")
	{
		oTexts.subjectTail = "обучение начато";
		oTexts.bodyStart = "Вами отмечено начало обучения по заявке";
		oTexts.withApplicant = true;
	}
	else if (sAction == "complete_training")
	{
		oTexts.subjectTail = "обучение пройдено";
		oTexts.bodyStart = "Вами отмечено прохождение обучения по заявке";
		oTexts.withApplicant = true;
	}

	return oTexts;
}

function collectNotifyData(teRequest, sAction, sBeginState)
{
	var oData = new Object();
	var iEventId = undefined;
	var sEventName = "";
	var catEvent;
	var dCreateDate;

	oData.action = Trim(String(sAction));
	oData.beginState = Trim(String(sBeginState));
	oData.requestId = OptInt(teRequest.id) != undefined ? String(Int(teRequest.id)) : "";

	dCreateDate = OptDate(teRequest.create_date);
	if (dCreateDate != undefined)
	{
		oData.requestDate = StrDate(dCreateDate, false);
	}
	else
	{
		oData.requestDate = StrDate(Date(), false);
	}

	iEventId = OptInt(teRequest.object_id);
	if (iEventId != undefined)
	{
		oData.eventId = String(Int(iEventId));
	}
	else
	{
		oData.eventId = "";
	}

	sEventName = Trim(String(teRequest.object_name));
	if (sEventName == "" && iEventId != undefined)
	{
		catEvent = ArrayOptFirstElem(XQuery("for $e in events where $e/id = " + Int(iEventId) + " return $e"));
		if (catEvent != undefined)
		{
			sEventName = Trim(String(catEvent.name));
		}
	}
	oData.eventName = sEventName;
	oData.applicantFullname = Trim(String(teRequest.person_fullname));

	return oData;
}

function htmlEscapeNotify(value)
{
	var s = "";

	s = String(value);
	s = StrReplace(s, "&", "&amp;");
	s = StrReplace(s, "<", "&lt;");
	s = StrReplace(s, ">", "&gt;");

	return s;
}

function buildNotifyEmail(oNotifyData, iPersonId)
{
	var oData = new Object();
	var oTexts;
	var sRequestUrl = "";
	var sEventUrl = "";
	var sFullname = "";
	var sRequestId = "";
	var sRequestDate = "";
	var sEventName = "";
	var sApplicantFullname = "";
	var sApplicantHtml = "";
	var sAction = "";
	var sBeginState = "";
	var catPerson;

	sAction = Trim(String(oNotifyData.GetOptProperty("action", "")));
	sBeginState = Trim(String(oNotifyData.GetOptProperty("beginState", "")));
	oTexts = getNotifyTexts(sAction, sBeginState);

	catPerson = ArrayOptFirstElem(XQuery("for $elem in collaborators where $elem/id = " + OptInt(iPersonId, 0) + " return $elem"));
	sFullname = catPerson != undefined ? Trim(String(catPerson.fullname)) : "";

	sRequestId = Trim(String(oNotifyData.GetOptProperty("requestId", "")));
	sRequestDate = Trim(String(oNotifyData.GetOptProperty("requestDate", "")));
	sEventName = Trim(String(oNotifyData.GetOptProperty("eventName", "")));
	sApplicantFullname = Trim(String(oNotifyData.GetOptProperty("applicantFullname", "")));

	sFullname = htmlEscapeNotify(sFullname);
	sRequestDate = htmlEscapeNotify(sRequestDate);
	sEventName = htmlEscapeNotify(sEventName);
	sApplicantFullname = htmlEscapeNotify(sApplicantFullname);

	sRequestUrl = getNotifyLinkUrl(getNotifyLinkKind(sAction), sRequestId);
	sEventUrl = getNotifyLinkUrl("events", oNotifyData.GetOptProperty("eventId", ""));

	if (tools_web.is_true(oTexts.withApplicant) && sApplicantFullname != "")
	{
		sApplicantHtml = " сотрудника <strong>" + sApplicantFullname + "</strong>";
	}

	oData.subject = "Заявка № " + sRequestId + " от " + sRequestDate + " " + oTexts.subjectTail;
	oData.body =
		"<p>Уважаемый, <strong>" + sFullname + "</strong></p>" +
		"<p>" + oTexts.bodyStart + " <a href=\"" + sRequestUrl + "\">№" + sRequestId + "</a> от " + sRequestDate +
		sApplicantHtml +
		" на мероприятие, <a href=\"" + sEventUrl + "\">" + sEventName + "</a>.</p>";

	return oData;
}

function sendEmail(iPersonId, sNotifCode, oData)
{
	var bResult = tools.create_notification(sNotifCode, Int(iPersonId), tools.object_to_text(oData, "json"));
	return bResult;
}

function sendEmailToMany(arrPersonIds, sNotifCode, oNotifyData)
{
	var arrSendResult = [];
	var arrClearedPersonIds = [];
	var iPersonId = undefined;
	var bResult = false;
	var oEmail;
	var oResult;

	if (arrPersonIds == undefined)
	{
		return arrSendResult;
	}

	arrClearedPersonIds = ArraySelect(arrPersonIds, "OptInt(This, 0) != 0");
	arrClearedPersonIds = ArraySelectDistinct(arrClearedPersonIds, "Int(This)");

	for (iPersonId in arrClearedPersonIds)
	{
		oEmail = buildNotifyEmail(oNotifyData, iPersonId);
		bResult = sendEmail(iPersonId, sNotifCode, oEmail);

		oResult = new Object();
		oResult.personId = String(iPersonId);
		oResult.ok = bResult;

		arrSendResult.push(oResult);
	}

	return arrSendResult;
}

function notifyUsers(teRequest, sAction, sBeginState, arrPersonIds, oResult)
{
	var oNotifyData;
	var arrSendResult;
	var arrFailed;
	var sFailedList = "";

	oNotifyData = collectNotifyData(teRequest, sAction, sBeginState);
	arrSendResult = sendEmailToMany(arrPersonIds, "TEST_notification", oNotifyData);
	arrFailed = ArraySelect(arrSendResult, "!tools_web.is_true(This.ok)");
	sFailedList = ArrayMerge(arrFailed, "This.personId", ", ");

	if (oResult != undefined && sFailedList != "")
	{
		oResult.error = true;
		oResult.message = "Сообщения пользователям с id: " + sFailedList + ", не удалось отправить";
	}
}
%>
