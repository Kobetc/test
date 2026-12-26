<%
var sLog = "Session";

function dispatch(sAction, data) {
	EnableLog(sLog, true)

	var result;

	if (sAction == "getCurrentUser") {
		result = getCurrentUser(data);
	}
	else if (sAction == "logout") {
		result = logout(data);
	}

	EnableLog(sLog, false)

	return result;
}

function getCurrentUserRoles(iUserId)
{
	var arrRoles = new Array();
	var catSuperAdminMember = undefined;

	iUserId = OptInt(iUserId, 0);
	if (iUserId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	arrRoles.push("Employee");

	catSuperAdminMember = ArrayOptFirstElem(XQuery("for $elem in group_collaborators where $elem/code = " + XQueryLiteral("TEST_training_superadmins_group") + " and $elem/collaborator_id = " + iUserId + " return $elem/Fields('id')"));
	if (catSuperAdminMember != undefined)
	{
		arrRoles.push("SuperAdmin");
	}

	return arrRoles;
}

function getCurrentUser(data)
{
	var iUserId = 0;
	var oUser = undefined;
	var oData = new Object();

	iUserId = OptInt(curUserID, 0);
	oUser = ArrayOptFirstElem(XQuery("for $elem in collaborators where $elem/id = " + iUserId + " return $elem/Fields('id','fullname','email')"));

	if (oUser == undefined)
	{
		throw "Текущий сотрудник не определен";
	}

	oData.id = String(oUser.id);
	oData.fullname = String(oUser.fullname);
	oData.email = String(oUser.email);
	oData.roles = getCurrentUserRoles(iUserId);

	return oData;
}



function logout(data)
{
	var oData = new Object();

	Request.DropSession();
	Request.AddRespHeader("Set-Cookie", "SessionID=(null); expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; HttpOnly", false);
	Request.AddRespHeader("Set-Cookie", "x-auth-id=(null); expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=localhost", false);

	oData.logout = true;
	return oData;
}
%>
