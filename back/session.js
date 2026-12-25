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
