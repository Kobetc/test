<%
var sLog = "Session";

function dispatch(sAction, data) {
	EnableLog(sLog, true)

	var result;

	if (sAction == "getCurrentUser") {
		result = getCurrentUser();
	}
	else if (sAction == "logout") {
		result = logout();
	}

	EnableLog(sLog, false)

	return result;
}

function getCurrentUser()
{
	var iUserId = 0;
	var oUser = undefined;
	var oData = new Object();

	iUserId = OptInt(curUserID, 0);
	Server.Execute(AppDirectoryPath() + "/wt/web/test/back/common.js");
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



function logout()
{
	var oData = new Object();

	Request.DropSession();
	Request.AddRespHeader("Set-Cookie", "SessionID=(null); expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; HttpOnly", false);
	Request.AddRespHeader("Set-Cookie", "x-auth-id=(null); expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=localhost", false);

	oData.logout = true;
	return oData;
}
%>
