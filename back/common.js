<%
function getDirectBoss(iPersonId)
{
	var catPerson;
	var iBossSubdivisionId;
	var catBoss;

	iPersonId = OptInt(iPersonId);
	if (iPersonId == undefined) throw "Текущий сотрудник не определен";

	catPerson = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		SELECT \
			position_parent_id=c.position_parent_id, \
			is_boss=p.is_boss, \
			parent_object_id=s.parent_object_id \
		FROM collaborators AS c \
		LEFT JOIN positions AS p ON p.id=c.position_id \
		LEFT JOIN subdivisions AS s ON s.id=c.position_parent_id \
		WHERE \
			c.id=@person_id \
	"));

	if (catPerson == undefined) throw "Текущий сотрудник не определен";

	if (tools_web.is_true(catPerson.is_boss))
	{
		iBossSubdivisionId = OptInt(catPerson.parent_object_id, 0);
	}
	else
	{
		iBossSubdivisionId = OptInt(catPerson.position_parent_id, 0);
	}

	if (iBossSubdivisionId == 0) return undefined;

	catBoss = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @subdivision_id bigint=" + iBossSubdivisionId + "; \
		SELECT \
			id=c.id, \
			fullname=c.fullname \
		FROM collaborators AS c \
		INNER JOIN positions AS p ON p.id=c.position_id \
		WHERE \
			c.position_parent_id=@subdivision_id \
			AND p.is_boss=1 \
	"));

	return catBoss;
}

function getEducationManager(iPersonId)
{
	var catBossType;
	var iBossTypeId;
	var catPerson;
	var iSubdivisionId;
	var iOrgId;
	var catManager;

	iPersonId = OptInt(iPersonId);
	if (iPersonId == undefined) throw "Текущий сотрудник не определен";

	catBossType = ArrayOptFirstElem(XQuery("for $elem in boss_types where $elem/code = 'TEST_education_manager' return $elem/Fields('id')"));
	if (catBossType == undefined) return undefined;

	iBossTypeId = OptInt(catBossType.id, 0);
	if (iBossTypeId == 0) return undefined;

	catPerson = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		SELECT \
			position_parent_id=c.position_parent_id, \
			org_id=c.org_id \
		FROM collaborators AS c \
		WHERE \
			c.id=@person_id \
	"));

	if (catPerson == undefined) throw "Текущий сотрудник не определен";

	iSubdivisionId = OptInt(catPerson.position_parent_id, 0);
	iOrgId = OptInt(catPerson.org_id, 0);

	if (iSubdivisionId != 0)
	{
		catManager = ArrayOptFirstElem(XQuery("sql:\
			DECLARE @subdivision_id bigint=" + iSubdivisionId + "; \
			DECLARE @boss_type_id bigint=" + iBossTypeId + "; \
			WITH tree (id, parent_object_id, level) AS ( \
				SELECT \
					id, \
					parent_object_id, \
					1 \
				FROM subdivisions \
				WHERE \
					id=@subdivision_id \
				UNION ALL \
				SELECT \
					s.id, \
					s.parent_object_id, \
					tree.level+1 \
				FROM subdivisions AS s \
				INNER JOIN tree ON s.id=tree.parent_object_id \
			) \
			SELECT TOP 1 \
				id=c.id, \
				fullname=c.fullname \
			FROM tree \
			INNER JOIN func_managers AS fm ON fm.object_id=tree.id \
				AND fm.catalog=N'subdivision' \
				AND fm.boss_type_id=@boss_type_id \
			INNER JOIN collaborators AS c ON c.id=fm.person_id \
			ORDER BY tree.level ASC \
		"));

		if (catManager != undefined) return catManager;
	}

	if (iOrgId == 0) return undefined;

	catManager = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @org_id bigint=" + iOrgId + "; \
		DECLARE @boss_type_id bigint=" + iBossTypeId + "; \
		SELECT TOP 1 \
			id=c.id, \
			fullname=c.fullname \
		FROM func_managers AS fm \
		INNER JOIN collaborators AS c ON c.id=fm.person_id \
		WHERE \
			fm.object_id=@org_id \
			AND fm.catalog=N'org' \
			AND fm.boss_type_id=@boss_type_id \
	"));

	return catManager;
}

function getPersonBudget(iPersonId, iYear)
{
	var catBudget;

	iPersonId = OptInt(iPersonId);
	if (iPersonId == undefined) throw "Текущий сотрудник не определен";

	iYear = OptInt(iYear, 0);
	if (iYear == 0)
	{
		iYear = Year(Date());
	}

	catBudget = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		DECLARE @budget_year int=" + iYear + "; \
		WITH person_sub AS ( \
			SELECT \
				position_parent_id \
			FROM collaborators \
			WHERE \
				id=@person_id \
		), \
		tree (id, parent_object_id, level) AS ( \
			SELECT \
				s.id, \
				s.parent_object_id, \
				1 \
			FROM subdivisions AS s \
			INNER JOIN person_sub AS p ON p.position_parent_id=s.id \
			UNION ALL \
			SELECT \
				s.id, \
				s.parent_object_id, \
				tree.level+1 \
			FROM subdivisions AS s \
			INNER JOIN tree ON s.id=tree.parent_object_id \
		), \
		holders AS ( \
			SELECT \
				id, \
				ROW_NUMBER() OVER (ORDER BY level DESC) AS idx \
			FROM tree \
		) \
		SELECT TOP 1 \
			id=b.id, \
			amount=b.amount, \
			limit=b.limit, \
			subdivision_id=b.subdivision_id, \
			year=b.year \
		FROM cc_test_budgets AS b \
		INNER JOIN holders AS h ON h.id=b.subdivision_id \
		WHERE \
			b.year=@budget_year \
			AND h.idx IN (1, 2) \
		ORDER BY CASE WHEN h.idx=2 THEN 0 ELSE 1 END \
	"));

	return catBudget;
}

function getTopSubdivisionId(iOrgId)
{
	var catSub;

	iOrgId = OptInt(iOrgId, 0);
	if (iOrgId == 0)
	{
		return 0;
	}

	// Верхнее подразделение организации не имеет родителя.
	catSub = ArrayOptFirstElem(XQuery("for $elem in subdivisions where $elem/org_id = " + iOrgId + " and $elem/parent_object_id = null() return $elem/Fields('id')"));
	if (catSub == undefined)
	{
		return 0;
	}

	return OptInt(catSub.id, 0);
}

function getCurrentUserRoles(iUserId)
{
	var arrRoles = new Array();
	var catPerson = undefined;
	var catOrg = undefined;
	var catPos = undefined;
	var catBossType = undefined;
	var catEduBoss = undefined;
	var catEduMember = undefined;
	var catCuratorMember = undefined;
	var catObserverMember = undefined;
	var iOrgId = 0;
	var iPosId = 0;
	var iSubId = 0;
	var iBossTypeId = 0;
	var iTopSubId = 0;
	var iEduSubId = 0;
	var bTestOrg = false;
	var bBoss = false;
	var bDirector = false;
	var bEduUnit = false;

	iUserId = OptInt(iUserId, 0);
	if (iUserId == 0)
	{
		throw "Текущий сотрудник не определен";
	}

	catPerson = ArrayOptFirstElem(XQuery("for $elem in collaborators where $elem/id = " + iUserId + " return $elem/Fields('id','org_id','position_id','position_parent_id')"));
	if (catPerson == undefined)
	{
		throw "Текущий сотрудник не определен";
	}

	iOrgId = OptInt(catPerson.org_id, 0);
	iPosId = OptInt(catPerson.position_id, 0);
	iSubId = OptInt(catPerson.position_parent_id, 0);

	if (iOrgId != 0)
	{
		catOrg = ArrayOptFirstElem(XQuery("for $elem in orgs where $elem/id = " + iOrgId + " return $elem/Fields('id','code')"));
		// Роли сотрудника и руководителя считаются только внутри TEST_ORG.
		if (catOrg != undefined && String(catOrg.code) == "TEST_ORG")
		{
			bTestOrg = true;
		}
	}

	if (iPosId != 0)
	{
		catPos = ArrayOptFirstElem(XQuery("for $elem in positions where $elem/id = " + iPosId + " return $elem/Fields('id','is_boss')"));
		if (catPos != undefined)
		{
			bBoss = tools_web.is_true(catPos.is_boss);
		}
	}

	catBossType = ArrayOptFirstElem(XQuery("for $elem in boss_types where $elem/code = " + XQueryLiteral("TEST_education_manager") + " return $elem/Fields('id')"));
	if (catBossType != undefined)
	{
		iBossTypeId = OptInt(catBossType.id, 0);
	}

	if (bTestOrg)
	{
		iTopSubId = getTopSubdivisionId(iOrgId);
		if (iBossTypeId != 0)
		{
			// Учебный узел — подразделение ответственного, который сам руководитель.
			catEduBoss = ArrayOptFirstElem(XQuery("sql:\
				DECLARE @boss_type_id bigint=" + iBossTypeId + "; \
				SELECT TOP 1 \
					position_parent_id=c.position_parent_id \
				FROM func_managers AS fm \
				INNER JOIN collaborators AS c ON c.id=fm.person_id \
				INNER JOIN positions AS p ON p.id=c.position_id \
				WHERE \
					fm.boss_type_id=@boss_type_id \
					AND ISNULL(fm.is_finished,0)=0 \
					AND p.is_boss=1 \
			"));
			if (catEduBoss != undefined)
			{
				iEduSubId = OptInt(catEduBoss.position_parent_id, 0);
			}
		}
		// Директор — руководитель верхнего подразделения.
		bDirector = bBoss && iTopSubId != 0 && iSubId == iTopSubId;
		// Учебный узел — подразделение начальника обучения и его сотрудники.
		bEduUnit = iEduSubId != 0 && iSubId == iEduSubId;
	}

	// Сотрудник подаёт заявки: TEST_ORG, кроме директора и учебного узла.
	if (bTestOrg && !bDirector && !bEduUnit)
	{
		arrRoles.push("Employee");
	}

	// Руководитель — is_boss, кроме начальника учебного узла.
	if (bTestOrg && bBoss && !bEduUnit)
	{
		arrRoles.push("SubdivisionManager");
	}

	if (iBossTypeId != 0)
	{
		catEduMember = ArrayOptFirstElem(XQuery("for $elem in func_managers where $elem/person_id = " + iUserId + " and $elem/boss_type_id = " + iBossTypeId + " and $elem/is_finished != true() return $elem/Fields('id')"));
		if (catEduMember != undefined)
		{
			arrRoles.push("TrainingResponsible");
		}
	}

	catCuratorMember = ArrayOptFirstElem(XQuery("for $elem in group_collaborators where $elem/code = " + XQueryLiteral("TEST_training_curators_group") + " and $elem/collaborator_id = " + iUserId + " return $elem/Fields('id')"));
	if (catCuratorMember != undefined)
	{
		arrRoles.push("Curator");
	}

	catObserverMember = ArrayOptFirstElem(XQuery("for $elem in group_collaborators where $elem/code = " + XQueryLiteral("TEST_training_observers_group") + " and $elem/collaborator_id = " + iUserId + " return $elem/Fields('id')"));
	if (catObserverMember != undefined)
	{
		arrRoles.push("Observer");
	}

	return arrRoles;
}

function checkCurrentUserRole(iUserId, sRole)
{
	var arrRoles;
	var sItem;
	var bHasRole;

	arrRoles = getCurrentUserRoles(iUserId);
	bHasRole = false;
	for (sItem in arrRoles)
	{
		if (String(sItem) == String(sRole))
		{
			bHasRole = true;
		}
	}
	// Выбранная роль должна действительно быть у сотрудника.
	return bHasRole;
}
%>
