/* eslint-disable @typescript-eslint/no-require-imports */
const { describe, it } = require('mocha');
const { expect } = require('chai');
const { SBVRParser } = require('../sbvr-parser');

const model = `
Term: pilot
Term: licence
Term: plane
Fact type: pilot has licence
Fact type: pilot can fly plane
Fact type: plane is old
`;
const pilot = ['Term', 'pilot', 'Default'];
const licence = ['Term', 'licence', 'Default'];
const plane = ['Term', 'plane', 'Default'];

// Returns the LF of the condition on the variable that the rule is about
const parseCondition = function (rule) {
	const lf = SBVRParser.createInstance().matchAll(
		model + 'Rule: It is necessary that ' + rule,
		'Process',
	);
	const formulation = lf[lf.length - 1][1];
	// ['NecessityFormulation', ['UniversalQuantification', ['Variable', num, term, condition], ...]]
	return formulation[1][1][3];
};

describe('negated verbs', function () {
	it('negate the quantification that follows them', function () {
		expect(
			parseCondition(
				'each pilot that does not have a licence, can fly a plane',
			),
		).to.deep.equal([
			'LogicalNegation',
			[
				'ExistentialQuantification',
				['Variable', ['Number', 1], licence],
				[
					'AtomicFormulation',
					['FactType', pilot, ['Verb', 'has', false], licence],
					['RoleBinding', pilot, 0],
					['RoleBinding', licence, 1],
				],
			],
		]);
	});

	it('negate a cardinality quantification that follows them', function () {
		expect(
			parseCondition(
				'each pilot that can not fly at least 2 planes, has a licence',
			),
		).to.deep.equal([
			'LogicalNegation',
			[
				'AtLeastNQuantification',
				['MinimumCardinality', ['Number', 2]],
				['Variable', ['Number', 1], plane],
				[
					'AtomicFormulation',
					['FactType', pilot, ['Verb', 'can fly', false], plane],
					['RoleBinding', pilot, 0],
					['RoleBinding', plane, 1],
				],
			],
		]);
	});

	it('negate only the fact when what follows is not quantified', function () {
		expect(
			parseCondition(
				'each pilot that does not have the licence, can fly a plane',
			),
		).to.deep.equal([
			'AtomicFormulation',
			['FactType', pilot, ['Verb', 'has', true], licence],
			['RoleBinding', pilot, 0],
			['RoleBinding', licence, licence],
		]);
	});

	it('negate only the fact when the quantification comes before them', function () {
		expect(
			parseCondition('each plane that a pilot can not fly, is old'),
		).to.deep.equal([
			'ExistentialQuantification',
			['Variable', ['Number', 1], pilot],
			[
				'AtomicFormulation',
				['FactType', pilot, ['Verb', 'can fly', true], plane],
				['RoleBinding', pilot, 1],
				['RoleBinding', plane, 0],
			],
		]);
	});
});
