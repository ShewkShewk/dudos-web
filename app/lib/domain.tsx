export type Tournament = {
	id: number
	date: string
	name: string
	loaded: boolean
	updatedTime: string
}

type BallotResult = "WIN" | "LOSS" | "BYE" | "FFT" | "UNKNOWN";

type Entry = {
	id: number;
	name: string;
};

type Judge = {
	id: number;
	personId: number;
	name: string;
	started: boolean;
};

export type SectionPairing = {
	sectionId: number
	flight: number
	room: string | null;
	affEntry: Entry | null;
	affResult: BallotResult | null;
	negEntry: Entry | null;
	negResult: BallotResult | null;
	judges?: Judge[];
}

export type EventPairing = {
	name: string;
	number: number;
	flighted: boolean
	startTime: string;
	pairings: SectionPairing[];
}

export type TournamentPairings = {
	name: string;
	updateTime: string;
	eventPairings: EventPairing[];
};

export type Summary = {
	tournamentCount: number;
	roundCount: number;
}

export type SchoolStatus = {
	id: number;
	schoolName: string;
	checkedIn: boolean;
}

export type TournamentSchoolsStatus = {
	name: string;
	updateTime: string;
	schoolsStatus: SchoolStatus[];
}

export type SchoolEntryCount = {
	id: number;
	name: string;
	entryCount: number;
	studentCount: number;
}

export type EventSchoolCounts = {
	id: number;
	name: string;
	entryCount: number;
	studentCount: number;
	schools: SchoolEntryCount[];
}

export type TournamentEventSchoolCounts = {
	name: string;
	events: EventSchoolCounts[];
}

export type Event = {
	id: number;
	name: string;
	speakerAwardsCount: number;
	entryAwardsCount: number;
}

export type SpeakerAward = {
	rank: number;
	studentName: string;
	schoolName: string;
}

export type TournamentSchoolResult = {
	schoolId: number;
	schoolName: string;
	events: SchoolEventResult[];
}

export type SchoolEventResult = {
	id: number;
	name: string;
	entryCount: number;
	studentCount: number;
	entryWins: number;
	entryLosses: number;
}

export type EntryAward = {
	rank: number;
	entryName: string;
	schoolName: string;
}

export type StudentParticipationReport = {
	studentId: number;
	studentFirstName: string;
	studentLastName: string;
	districtId: string | null;
	schoolName: string;
	tournamentCount: number;
	tournaments: TournamentParticipationEntry[];
}

export type TournamentParticipationEntry = {
	tournamentId: number;
	tournamentName: string;
	active: boolean;
}

export type TournamentActiveStudent = {
	tabroomId: number;
	// null until a district id sync has filled it in.
	districtId: string | null;
	firstName: string;
	// "" when the student has no middle name.
	middleName: string;
	lastName: string;
	// The student's current school, which can differ from the school they competed for in this
	// tournament. "" when the school has no stored name.
	schoolName: string;
}

export type School = {
	id: number;
	// "" when the school has no stored name.
	name: string;
	// Imported tournaments the school checked in to. Global, not scoped to one tournament.
	tournamentCount: number;
	// Students currently attributed to the school across every imported tournament.
	studentCount: number;
}

// Free-form. districtId is the only key the backend itself uses; it is absent when unset.
// bear_given is set by this app: only true means the student has a bear.
export type StudentMetadata = {
	districtId?: string;
	bear_given?: boolean;
	[key: string]: unknown;
}

export type SchoolStudent = {
	tabroomId: number;
	firstName: string;
	// "" when the student has no middle name.
	middleName: string;
	lastName: string;
	gradYear: number;
	// Imported tournaments where the student has an active entry. Student.tournaments and the
	// participation report also include ones with no active entry, so their counts can be higher.
	tournamentCount: number;
	// null when no metadata is stored.
	metadata: StudentMetadata | null;
}

export type Student = {
	tabroomId: number;
	firstName: string;
	// "" when the student has no middle name.
	middleName: string;
	lastName: string;
	gradYear: number;
	// The student's current school. schoolName is "" when it has no stored name.
	schoolId: number;
	schoolName: string;
	// null when no metadata is stored.
	metadata: StudentMetadata | null;
	// Every imported tournament the student was entered in, even with no active entry there.
	tournaments: TournamentParticipationEntry[];
}

export type StudentSearchResult = {
	tabroomId: number;
	// null when unset.
	districtId: string | null;
	firstName: string;
	// "" when the student has no middle name.
	middleName: string;
	lastName: string;
	gradYear: number;
	// The student's current school. schoolName is "" when it has no stored name.
	schoolId: number;
	schoolName: string;
}

// Returned by this app's /api/students/search route, not by the backend.
export type StudentSearchResponse = {
	students: StudentSearchResult[];
	// True when more students matched than were returned.
	hasMore: boolean;
}
