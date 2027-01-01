<%
function getPersonSubdivisionPath(iPersonId)
{
	var catCollaborator;
	var iSubdivisionId;
	var arrSubdivisionRows;
	var arrSubdivisionPath;
	var catSubdivisionRow;
	var oSubdivisionNode;
	var i;

	iPersonId = OptInt(iPersonId);
	if (iPersonId == undefined) throw "Текущий сотрудник не определен";

	catCollaborator = ArrayOptFirstElem(XQuery("sql:\
		DECLARE @person_id bigint=" + iPersonId + "; \
		SELECT \
			position_parent_id=c.position_parent_id \
		FROM collaborators AS c \
		WHERE \
			c.id=@person_id \
	"));

	if (catCollaborator == undefined) throw "Текущий сотрудник не определен";

	iSubdivisionId = OptInt(catCollaborator.position_parent_id);
	if (iSubdivisionId == undefined) throw "Подразделение сотрудника не определено";

	arrSubdivisionRows = ArraySelectAll(XQuery("sql:\
		DECLARE @subdivision_id bigint=" + iSubdivisionId + "; \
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
		SELECT \
			id=tree.id, \
			level=tree.level \
		FROM tree \
		ORDER BY tree.level DESC \
	"));

	if (ArrayOptFirstElem(arrSubdivisionRows) == undefined) throw "Подразделение сотрудника не определено";

	arrSubdivisionPath = new Array();
	for (i = 0; i < arrSubdivisionRows.length; i++)
	{
		catSubdivisionRow = arrSubdivisionRows[i];
		oSubdivisionNode = new Object();
		oSubdivisionNode.id = OptInt(catSubdivisionRow.id);
		oSubdivisionNode.index = i + 1;
		arrSubdivisionPath.push(oSubdivisionNode);
	}

	return arrSubdivisionPath;
}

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
%>
