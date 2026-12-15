import type { Diagram, Project, RichText, SkillGroup, Station } from './types';

/**
 * The lead story: AOP, which Willy led and built end to end. Public copy only: what the
 * platform does and why it is built that way. No internal names, systems, volumes or
 * operating metrics.
 *
 * One word per thing throughout: request, procedure, runtime, agent, tool service,
 * action, person. Each fact is stated once.
 */
export const featured: {
	id: string;
	title: string;
	context: string;
	period: string;
	station: Station['id'];
	summary: string;
	/** What it is built with, by layer: a legend, as on the map. Names few readers know carry a note. */
	stack: SkillGroup[];
	/** The heading over the outcome: "Result" for a measured figure, "Status" while it rolls out. */
	outcomeLabel: 'Result' | 'Status';
	/** The outcome, led by its figure or status word, as on the project rows. */
	outcome: Required<Project['outcome']>;
	/** How the work was done before AOP: one sentence beside the outcome. */
	before: string;
	/** How a request moves, one step per component; `node` is that component in the diagram. */
	flow: { node: string; text: RichText }[];
	/** The decisions behind it, a row per part. Each line says what was done and why. */
	ledger: { label: string; points: RichText[] }[];
	diagram: Diagram;
} = {
	id: 'aop',
	title: 'AOP, the Agent Operation Platform',
	context: 'TikTok, privacy operations',
	period: '2026–now',
	station: 'sea2',
	summary:
		'An LLM agent platform for TikTok’s privacy requests. I led it from the feasibility study to production, and I designed and built it end to end.',
	stack: [
		{ label: 'Services', items: [{ name: 'Go' }, { name: 'Kitex', gloss: 'RPC' }, { name: 'MongoDB' }, { name: 'Serverless' }] },
		{ label: 'Agents', items: [{ name: 'Python' }, { name: 'LangGraph' }, { name: 'MCP' }, { name: 'Hybrid search' }] }
	],
	outcomeLabel: 'Status',
	outcome: { figure: 'Live', text: 'since December 2026, in a staged rollout' },
	before: 'Before AOP, each type of request needed its own automation code. A request outside that code waited for a person.',
	flow: [
		{
			node: 'runtime',
			text: 'The runtime follows the procedure step by step, so the agent cannot skip a check. A new procedure ships as data, with no code change.'
		},
		{
			node: 'agent',
			text: 'At a step that needs judgment, the agent picks one answer from a fixed list. Any other answer goes to a person.'
		},
		{
			node: 'tools',
			text: 'The tool service does every action, such as a reply or a takedown. The agent can only read through it.'
		}
	],
	ledger: [
		{
			label: 'Runtime',
			points: [
				'A **compiler** checks each procedure before it ships: every outcome needs a next step, and every path must end.',
				'A request stays on the procedure version that it started with, even after a new version goes live.',
				'If the user writes again before the first action, the runtime judges the request again. After an action, it only records new messages.'
			]
		},
		{
			label: 'Agent',
			points: [
				'The agent gets read-only tools through MCP. Every write goes through the runtime.',
				'Each tool call is bound to the request of its run. A **prompt\u00a0injection** that names another request gets nothing.',
				'The agent runs a ReAct loop. Code stops the loop at a budget of searches, calls and time.'
			]
		},
		{
			label: 'Tool service',
			points: [
				'A ledger keyed by request ID runs each action **at\u00a0most\u00a0once**, across retries and servers.',
				'A write with an unclear result is marked unknown and never sent again blindly. A takedown counts as done only after a read-back confirms it.',
				'Each tool’s schema comes from typed Go code, so the catalog cannot drift from the code.'
			]
		},
		{
			label: 'Release',
			points: [
				'Each agent run records its model, prompt and procedure versions, so a run can be **replayed** to trace a fault.',
				'One stored decision says which system owns each request, so the old automation and the agent never both act on it.',
				'Production traffic started at 1% and moved to 5% after the first requests ran as expected.'
			]
		}
	],
	diagram: {
		caption: 'Orange is the automatic path. The agent reads through the tool service, and a request that it cannot answer goes to a person.',
		nodes: [
			{ id: 'request', label: 'Request', x: 1, y: 4, kind: 'actor', labelAt: 'above' },
			{ id: 'runtime', label: 'Runtime', note: 'Runs the procedure', x: 4, y: 4, kind: 'service' },
			{ id: 'agent', label: 'Agent', note: 'Reads only', x: 6.5, y: 2, kind: 'service', labelAt: 'above' },
			{ id: 'tools', label: 'Tool service', note: 'Every action, once', x: 9.5, y: 4, kind: 'service' },
			{ id: 'resolved', label: 'Resolved', note: 'Live', x: 11, y: 4, kind: 'store', labelAt: 'above' },
			{ id: 'person', label: 'Person', note: 'Takes over', x: 11, y: 7, kind: 'external' }
		],
		edges: [
			{ from: 'request', to: 'runtime', route: true },
			{ from: 'runtime', to: 'agent' },
			{ from: 'agent', to: 'tools' },
			{ from: 'runtime', to: 'tools', route: true },
			{ from: 'tools', to: 'resolved', route: true },
			{ from: 'runtime', to: 'person' }
		]
	}
};

export const projects: Project[] = [
	{
		id: 'takedown',
		title: 'Privacy takedown automation',
		outcome: { figure: '80%', text: 'of takedown requests automated, up from 25%' },
		context: 'TikTok, privacy operations',
		period: '2025–now',
		station: 'sea2',
		summary:
			'People ask TikTok to remove videos that show them without consent. I led the pipeline for every region outside the US, and I designed and built it end to end.',
		stack: ['Go', 'Serverless', 'Message queue', 'MongoDB', 'Vision-language model'],
		notes: [
			'A vision-language model reads each video in two passes, and the first stops the run for a public figure. Rules in code turn its scores into a decision. Low confidence sends the request to a person.',
			'Each takedown carries a stable request ID, so a repeated event removes a video once. The reply goes out after a read-back confirms the removal. Each appeal becomes exactly one ticket.',
			'Intake checks stop abusive requests before any model call.',
			'The rollout moved from a shadow phase to a four-country pilot, then to every region outside the US, behind a kill switch.',
			'The automated share rose from 25% in 2025 to **80%** in 2026. The median first reply fell from weeks to under 30 minutes.'
		],
		links: [],
		diagram: {
			caption:
				'A request passes intake checks, then a vision model scores the video. Rules in code decide, a removal is read back, and unsure cases go to a person.',
			nodes: [
				{ id: 'request', label: 'Request', x: 1, y: 4, kind: 'actor', labelAt: 'above' },
				{ id: 'intake', label: 'Intake checks', short: 'Intake', note: 'Stops abuse', x: 4, y: 4, kind: 'service' },
				{ id: 'model', label: 'Vision model', note: 'Two passes', x: 6.5, y: 2, kind: 'external', labelAt: 'above' },
				{ id: 'decision', label: 'Decision', note: 'Rules in code', x: 8, y: 4, kind: 'service' },
				{ id: 'removed', label: 'Removed', note: 'Read back', x: 11, y: 4, kind: 'store', labelAt: 'above' },
				{ id: 'person', label: 'Person', note: 'If unsure', x: 11, y: 6, kind: 'external' }
			],
			edges: [
				{ from: 'request', to: 'intake', route: true },
				{ from: 'intake', to: 'model', route: true },
				{ from: 'model', to: 'decision', route: true },
				{ from: 'decision', to: 'removed', route: true },
				{ from: 'decision', to: 'person' }
			]
		}
	},
	{
		id: 'region-change',
		title: 'Account region change',
		outcome: { figure: '82%', text: 'of region-change requests automated, up from none' },
		context: 'TikTok, privacy operations',
		period: '2025–2026',
		station: 'sjc',
		summary:
			'Users ask TikTok to move their account to another region. I led this automation and built it in four phases, up to moves that run once the user agrees.',
		stack: ['Go', 'Serverless', 'MongoDB', 'React'],
		notes: [
			'Fixed checks decide who can move, with no model, because a move cannot be undone. A failed or missing check stops the move.',
			'The user agrees through a single-use link that expires in 7 days. Opening the link changes nothing, so a mail scanner cannot agree by accident.',
			'Each status change is a compare-and-swap, so a specialist’s edit always wins over the automation.',
			'A monitor follows each move. A move not done in 24 hours goes to a person.',
			'Specialists handled every request by hand until mid-2025. By the second quarter of 2026, **82%** were handled automatically.'
		],
		links: [],
		diagram: {
			caption: 'Fixed checks come first, then a single-use link for the user to agree. A migration service moves the account, and a monitor watches the move.',
			nodes: [
				{ id: 'request', label: 'Request', x: 1, y: 4, kind: 'actor', labelAt: 'above' },
				{ id: 'checks', label: 'Eligibility', note: 'No model', x: 4, y: 4, kind: 'service' },
				{ id: 'consent', label: 'Consent link', note: 'Single use', x: 6.5, y: 2, kind: 'service', labelAt: 'above' },
				{ id: 'move', label: 'Account move', short: 'Move', note: 'Migration service', x: 8, y: 4, kind: 'external' },
				{ id: 'moved', label: 'Moved', note: 'Monitored', x: 11, y: 4, kind: 'store', labelAt: 'above' },
				{ id: 'person', label: 'Person', note: 'After 24 hours', x: 11, y: 6, kind: 'external' }
			],
			edges: [
				{ from: 'request', to: 'checks', route: true },
				{ from: 'checks', to: 'consent', route: true },
				{ from: 'consent', to: 'move', route: true },
				{ from: 'move', to: 'moved', route: true },
				{ from: 'move', to: 'person' }
			]
		}
	},
	{
		id: 'here',
		title: 'Here @ UIUC',
		outcome: { figure: '5,000+', text: 'students and 90+ instructors use it' },
		context: 'University of Illinois, part-time engineer',
		period: '2024',
		station: 'cmi',
		summary:
			'Classroom attendance for the University of Illinois, built under Professor Abdussalam Alawini. It runs on the university’s own domain.',
		stack: ['Express.js', 'MVC'],
		notes: [
			'Split the Express.js backend into routers, controllers and services.',
			'A unit test can now cover one layer at a time.'
		],
		links: [{ label: 'Open here.illinois.edu', href: 'https://here.illinois.edu/' }],
		shot: {
			name: 'here',
			emphasis: 'aside',
			alt: 'The Here @ UIUC landing page: the headline Scan Here, the line Effortlessly manage attendances with ease, and a Login to Get Started button.',
			caption: 'here.illinois.edu, captured October 2026.',
			width: 1600,
			height: 1000
		},
		diagram: {
			caption: 'Requests from students and instructors go through routers, then controllers, then services.',
			nodes: [
				{ id: 'students', label: 'Students', note: '5,000+', x: 1, y: 2, kind: 'actor', labelAt: 'above' },
				{ id: 'instructors', label: 'Instructors', note: '90+', x: 1, y: 6, kind: 'actor' },
				{ id: 'routers', label: 'Routers', note: 'Express.js', x: 5, y: 4, kind: 'service' },
				{ id: 'controllers', label: 'Controllers', x: 8, y: 4, kind: 'service', labelAt: 'above' },
				{ id: 'services', label: 'Services', x: 11, y: 4, kind: 'service' }
			],
			edges: [
				{ from: 'students', to: 'routers' },
				{ from: 'instructors', to: 'routers' },
				{ from: 'routers', to: 'controllers', route: true },
				{ from: 'controllers', to: 'services', route: true }
			]
		}
	},
	{
		id: 'muosaic',
		title: 'Muosaic',
		outcome: { text: 'OAuth 2.0 sign-in and a new access-control model for shared assets' },
		context: 'Kocree, software engineer intern',
		period: '2024',
		station: 'cmi',
		summary: 'A music co-creation platform where people make songs together.',
		stack: ['Svelte', 'Nest.js', 'PostgreSQL', 'NooBaa', 'Stytch'],
		notes: [
			'Added OAuth 2.0 sign-up and sign-in through Stytch.',
			'Redesigned the data model for access to shared assets, with permissions per user, teams per task and access rules per asset.',
			'Stored the assets in NooBaa, an S3-compatible object store.'
		],
		links: [{ label: 'Open the live demo', href: 'https://muosaic-demo.kocree.net/home' }],
		shot: {
			name: 'muosaic',
			emphasis: 'lead',
			alt: 'The Muosaic home page: the headline Make your music dreams come true over a night-time lake with a piano boat, and a row of trending Muosaics.',
			caption: 'The Muosaic demo, captured October 2026.',
			width: 1600,
			height: 1000
		},
		diagram: {
			caption: 'A Svelte client talks to a Nest.js API, which signs people in through Stytch and keeps data in PostgreSQL and assets in NooBaa.',
			nodes: [
				{ id: 'app', label: 'Web client', note: 'Svelte', x: 1, y: 4, kind: 'actor' },
				{ id: 'api', label: 'API', note: 'Nest.js', x: 5, y: 4, kind: 'service', labelAt: 'above' },
				{ id: 'stytch', label: 'Stytch', note: 'OAuth 2.0', x: 5, y: 7, kind: 'external', labelAt: 'right' },
				{ id: 'postgres', label: 'PostgreSQL', note: 'Data model', x: 10, y: 2, kind: 'store' },
				{ id: 'noobaa', label: 'NooBaa', note: 'S3-compatible assets', x: 10, y: 6, kind: 'store' }
			],
			edges: [
				{ from: 'app', to: 'api', route: true },
				{ from: 'api', to: 'stytch', route: true },
				{ from: 'api', to: 'postgres', route: true },
				{ from: 'api', to: 'noobaa' }
			]
		}
	},
	{
		id: 'orchestrator',
		title: 'Hybrid in-memory serverless orchestrator',
		outcome: { figure: 'Up to 25%', text: 'less added cost to meet a latency objective, in simulation' },
		context: 'University of Illinois, research with Kai-Siang Wang',
		station: 'cmi',
		summary:
			'A serverless orchestrator that keeps checkpoints on a workflow’s critical path in memory and the rest on disk. It meets a latency objective at the lowest cost.',
		stack: ['AWS Lambda', 'MemoryDB', 'DynamoDB'],
		notes: [
			'A decentralized orchestrator writes each function’s output to a durable store. A fan-in reads one checkpoint per parent, so store latency adds up on the critical path.',
			'Our algorithm ranks each function by its distance from the start and the end of the workflow. Dynamic programming then picks the fewest critical nodes to move to MemoryDB that still meet the latency objective.',
			'In simulation, it cut the added cost **up to 25%** below a baseline that moves the busiest fan-ins first.'
		],
		links: [{ label: 'Read the paper', href: 'https://drive.google.com/file/d/10u8F0rvaDctXtf7ZJZaqDRalzZoqudZJ/view' }],
		diagram: {
			caption:
				'A simplified workflow. Solid lines are function calls and dashed lines are checkpoint writes. The fan-in on the critical path writes its checkpoint to MemoryDB. The other functions write to DynamoDB; the drawing shows one of them.',
			key: 'Orange marks the critical path.',
			nodes: [
				{ id: 'entry', label: 'Entry', x: 1, y: 3, kind: 'actor', labelAt: 'above' },
				{ id: 'a', label: 'Function A', x: 4, y: 1, kind: 'service', labelAt: 'above' },
				{ id: 'b', label: 'Function B', x: 4, y: 5, kind: 'service', labelAt: 'left' },
				{ id: 'fanin', label: 'Fan-in', x: 7, y: 3, kind: 'service', labelAt: 'above' },
				{ id: 'exit', label: 'Exit', x: 11, y: 3, kind: 'service', labelAt: 'above' },
				{ id: 'memorydb', label: 'MemoryDB', note: 'In memory', x: 8, y: 7, kind: 'store' },
				{ id: 'dynamodb', label: 'DynamoDB', note: 'On disk', x: 3, y: 7, kind: 'store' }
			],
			edges: [
				{ from: 'entry', to: 'a', route: true },
				{ from: 'entry', to: 'b' },
				{ from: 'a', to: 'fanin', route: true },
				{ from: 'b', to: 'fanin' },
				{ from: 'fanin', to: 'exit', route: true },
				{ from: 'fanin', to: 'memorydb', checkpoint: true },
				{ from: 'b', to: 'dynamodb', checkpoint: true }
			]
		}
	},
	{
		id: 'ar-navigation',
		title: 'Augmented-reality navigation',
		outcome: { text: 'Led a team of 4 engineers' },
		station: 'tpe',
		summary: 'A location-based navigation app in augmented reality, with games inside it.',
		stack: ['Unity', 'C#', 'ARCore', 'Mapbox'],
		notes: [
			'Designed the games around image recognition with the ARCore SDK.',
			'Added 3D routing and maps with Mapbox.'
		],
		links: [{ label: 'Source on GitHub', href: 'https://github.com/willychang21/MapboxARGame' }],
		diagram: {
			caption: 'Camera frames go through ARCore image recognition into the Unity game, which routes with Mapbox.',
			nodes: [
				{ id: 'camera', label: 'Camera', x: 1, y: 2, kind: 'actor' },
				{ id: 'arcore', label: 'ARCore', note: 'Image recognition', x: 4, y: 2, kind: 'external', labelAt: 'above' },
				{ id: 'player', label: 'Player', x: 1, y: 6, kind: 'actor' },
				{ id: 'unity', label: 'Game', note: 'Unity, C#', x: 7, y: 5, kind: 'service' },
				{ id: 'mapbox', label: 'Mapbox', note: '3D routing, maps', x: 11, y: 5, kind: 'external' }
			],
			edges: [
				{ from: 'camera', to: 'arcore', route: true },
				{ from: 'arcore', to: 'unity', route: true },
				{ from: 'player', to: 'unity' },
				{ from: 'unity', to: 'mapbox', route: true }
			]
		}
	},
	{
		id: 'messenger',
		title: 'Realtime chat for iOS',
		outcome: { text: 'Text, location and media messaging on an MVVM architecture' },
		station: 'tpe',
		summary: 'A chat app for iOS, built with UIKit and Firebase.',
		stack: ['Swift', 'UIKit', 'Firebase', 'MapKit', 'AVFoundation'],
		notes: [
			'The MVVM architecture keeps each layer separate, so new features are simple to add.',
			'MapKit handles location messages, and AVFoundation handles photo and video messages.',
			'Firebase handles sign-in, live messages, data and file storage.'
		],
		links: [{ label: 'Source on GitHub', href: 'https://github.com/willychang21/Messenger' }],
		diagram: {
			caption: 'View, view model and model layers, with the model backed by 4 Firebase services.',
			nodes: [
				{ id: 'view', label: 'View', note: 'UIKit', x: 1, y: 4, kind: 'actor' },
				{ id: 'vm', label: 'ViewModel', x: 4, y: 4, kind: 'service', labelAt: 'above' },
				{ id: 'media', label: 'MapKit', note: 'AVFoundation', x: 4, y: 7, kind: 'external', labelAt: 'right' },
				{ id: 'model', label: 'Model', x: 7, y: 4, kind: 'service' },
				{ id: 'auth', label: 'Authentication', x: 11, y: 1, kind: 'store' },
				{ id: 'rtdb', label: 'Realtime Database', short: 'Realtime DB', x: 11, y: 3, kind: 'store' },
				{ id: 'firestore', label: 'Cloud Firestore', x: 11, y: 5, kind: 'store' },
				{ id: 'storage', label: 'Cloud Storage', x: 11, y: 7, kind: 'store' }
			],
			edges: [
				{ from: 'view', to: 'vm', route: true },
				{ from: 'vm', to: 'media' },
				{ from: 'vm', to: 'model', route: true },
				{ from: 'model', to: 'auth' },
				{ from: 'model', to: 'rtdb', route: true },
				{ from: 'model', to: 'firestore' },
				{ from: 'model', to: 'storage' }
			]
		}
	}
];
