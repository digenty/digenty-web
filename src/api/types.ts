import { AdmissionStatus, BoardingStatus, Gender, Relationship } from "@/types";
import { DateRange } from "react-day-picker";

export interface Branch {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  schoolId: number;
  name: string | null;
  address: string | null;
  phoneNumber: string;
  email: string;
  branchHeadId: number;
  country: string | null;
}

export type LevelType = "CRECHE" | "KINDERGARTEN" | "NURSERY" | "PRIMARY" | "JUNIOR_SECONDARY" | "SENIOR_SECONDARY";

export interface BranchClassLevel {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  levelName: string;
  levelType: LevelType;
  classNamePrefix: string | null;
  classStart: number | null;
  classEnd: number | null;
  branchId: number;
  schoolId: number;
}

export interface BranchWithClassLevels {
  branch: Branch;
  classLevels: BranchClassLevel[];
}

export interface ClassType {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  branchId: number;
  schoolId: number;
}

export interface Department {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  headOfDepartmentId: number | null;
  name: string;
  classroomId: number;
  branchId: number;
  schoolId: number;
}

export interface Arm {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  classId: number;
  classTeacherId: number | null;
  name: string;
  branchId: number;
  schoolId: number;
  departmentId: number;
}

export interface Student {
  id: number;
  uuid: string;
  firstName: string;
  lastName: string;
  middleName: string;
  email: string;
  gender: Gender;
  boardingStatus: BoardingStatus;
  dateOfBirth: string;
  address: string;
  emergencyContactName: string;
  emergencyContact: string;
  phoneNumber: string;
  secondaryPhoneNumber: string;
  studentStatus: AdmissionStatus;
  admissionNumber: string;
  medicalInformation: string;
  nationality: string;
  stateOfOrigin: string;
  joinedSchoolTerm: string;
  joinedSchoolSession: string;
  branch: string;
  class: string;
  departmentId: number | null;
  armId: number | null;
  arm: string;
  image: string | null;
  tags: string[];
  linkedParents: { id: number; image: string | null; fullName: string; relationship: string | null }[];
}

export interface Parent {
  id: number;
  uuid: string;
  firstName: string;
  lastName: string;
  image: string | null;
  middleName: string;
  email: string;
  phoneNumber: string;
  branch: string;
  branchId?: number;
  gender: Gender;
  relationship: Relationship | null;
  nationality: string;
  stateOfOrigin: string;
  address: string;
  secondaryPhoneNumber: string;
  tags: string[];
  linkedStudents: { id: number; fullName: string; image: string | null; relationship: string | null }[];
}

export interface AttendanceClassArm {
  armId: number;
  levelId: number;
  classArm: string;
  classTeacher: string;
  numberOfStudentInArm: number;
  attendancePercentage: number;
  lastUpdated: Date | null;
}

export interface AttendanceLevel {
  levelId: number;
  levelName: string;
  classArms: AttendanceClassArm[];
}

export interface Attendance {
  totalClasses: number;
  numberOfClassAttendanceTaken: number;
  totalStudents: number;
  overallAttendancePercentage: number;
  levels: AttendanceLevel[];
}

export type AttendanceSession = "MORNING" | "AFTERNOON" | "FULL_DAY";

export interface AttendanceLevelSettings {
  levelId: number;
  levelName: string;
  branchId: number;
  sessionsPerDay: 1 | 2;
  sessions: AttendanceSession[];
  effectiveFrom: string | null;
  configured: boolean;
}

export interface SessionAttendanceDto {
  attendanceTransactionId: number | null;
  session: AttendanceSession;
  isPresent: boolean | null;
}

export interface DayAttendanceDto {
  date: string;
  sessions: SessionAttendanceDto[];
}

export interface AttendanceWeek {
  week: string;
  days: DayAttendanceDto[];
}

export interface StudentTermAttendance {
  studentId: number;
  studentName: string;
  totalSessions: number;
  sessionsPresent: number;
  sessionsAbsent: number;
  sessionsPerDay: 1 | 2;
  attendancePercentage: number;
  weeks: AttendanceWeek[];
}

export interface Term {
  termId: number;
  term: string;
  isActiveTerm: boolean;
  startDate: string;
  endDate: string;
}

export interface Terms {
  academicSessionName: string;
  isActiveSession: boolean;
  terms: Term[];
}

export interface StudentAttendance {
  studentId: number;
  studentName: string;
  avatar?: string;
  isPresent: boolean;
}

export interface Grading {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  grade: string;
  upperLimit: number;
  lowerLimit: number;
  remark: string;
  classId: number;
  branchId: number;
  schoolId: number;
  isDefault: boolean;
}

export interface Assessment {
  assessmentId: number;
  assessmentName: string;
  score: number;
  weight: number;
}

export interface StudentUpdate {
  studentId: number;
  studentName: string;
  assessmentScores: {
    CA1: {
      assessmentId: number;
      assessmentName: string;
      score: number;
      weight: number;
    };
    CA2: {
      assessmentId: number;
      assessmentName: string;
      score: number;
      weight: number;
    };
    Exam: {
      assessmentId: number;
      assessmentName: string;
      score: number;
      weight: number;
    };
  };
  total: number;
  grade: string;
  remark: string;
}

export interface SubjectReport {
  subjectName: string;
  assessments: {
    assessmentId: number;
    assessmentName: string;
    score: number;
    weight: number;
  }[];
  total: number;
  grade: string;
  remark: string;
}

export interface DevelopmentSkill {
  id: number | null;
  name: string;
  displayOrder?: number;
  hasRatings?: boolean;
}

// Categories nested under GET /development-settings/level/{id} — categoryId/categoryName naming, includes skills.
// This is the only reliable source of a level's categories; the flat /development-settings/categories list mixes all levels together.
export interface DevelopmentCategory {
  categoryId: number;
  categoryName: string;
  displayOrder: number;
  skills: DevelopmentSkill[];
}

export interface RatingLegendEntry {
  value: number;
  label: string;
}

export interface DevelopmentLevelSettings {
  levelId: number;
  levelName: string;
  levelType: LevelType;
  branchId: number;
  categories: DevelopmentCategory[];
  ratingLegend: RatingLegendEntry[];
}

export interface SkillRating {
  skillId: number;
  skillName?: string;
  rating: number | null;
}

export interface StudentDevelopment {
  categoryId: number;
  categoryName: string;
  skills: SkillRating[];
}

export interface TeacherInputRecord {
  id: number | null;
  branchId: number;
  studentId: number;
  studentName: string;
  armId: number;
  termId: number;
  developments: StudentDevelopment[];
  ratingLegend: RatingLegendEntry[];
  classTeacherComment: string | null;
  midtermComment?: string | null;
}

// Proposed batch counterpart to GET /teacher-input/student/{studentId}/arm/{armId} — returns every
// student's current development ratings for the arm in one call, instead of one request per student.
export interface ArmTeacherInputStudentReport {
  studentId: number;
  studentName: string;
  developments: StudentDevelopment[];
  classTeacherComment: string | null;
  midtermComment?: string | null;
}

export interface MidtermAssessmentScore {
  assessmentId: number;
  assessmentName: string;
  /** null = not entered yet; render blank, never 0. */
  score: number | null;
  weight: number;
}

export interface MidtermSubjectReport {
  subjectId: number;
  subjectName: string;
  assessments: MidtermAssessmentScore[];
  subtotal: number | null;
  maxScore: number;
  percentage: number | null;
  grade: string | null;
  remark: string | null;
  /** false = nothing entered for this subject; subtotal/percentage/grade/remark are null. */
  scoresEntered: boolean;
}

export interface MidtermReport {
  schoolName: string;
  schoolLogo?: string | null;
  classTeacherName?: string | null;
  classTeacherSignature?: string | null;
  principalName?: string | null;
  principalSignature?: string | null;
  sessionName: string;
  termName: string;
  studentId: number;
  studentName: string;
  className: string;
  asOf: string;
  published: boolean;
  totalSessions: number;
  sessionsPresent: number;
  sessionsAbsent: number;
  sessionsPerDay: 1 | 2;
  subjectReports: MidtermSubjectReport[];
  overallPercentage: number | null;
  classTeacherComment: string | null;
  developments?: StudentDevelopment[];
  ratingLegend?: RatingLegendEntry[];
  principalComment?: string | null;
  principalCommentTitle?: string | null;
  /** Render by this, never by the settings. On COMMENT, subjectReports/developments/ratingLegend are empty and overallPercentage is null. */
  format?: MidtermFormat;
  age?: string | null;
  academicProgress?: MidtermCommentRow[] | null;
  personalQualities?: MidtermCommentRow[] | null;
}

export type MidtermFormat = "SCORE" | "COMMENT";

export interface MidtermCommentRow {
  id: number;
  name: string;
  comment: string | null;
}

export interface MidtermClassOverviewRow {
  studentId: number;
  studentName: string;
  subjectsWithScores: number;
  totalSubjects: number;
  overallPercentage: number | null;
  /** Null on the score view. */
  commentsFilled?: number | null;
  commentsExpected?: number | null;
}

export interface MidtermSettingClass {
  classId: number;
  className: string;
  /** What the class actually uses. */
  format: MidtermFormat;
  overridden: boolean;
}

export interface LevelMidtermSetting {
  levelId: number;
  levelName: string;
  branchId: number;
  /** The level's own setting. */
  format: MidtermFormat;
  configured: boolean;
  classes: MidtermSettingClass[];
}

export interface ArmCommentsStudent {
  studentId: number;
  studentName: string;
  subjects: MidtermCommentRow[];
  categories: MidtermCommentRow[];
}

export interface ArmCommentsResponse {
  armId: number;
  termId: number;
  published: boolean;
  students: ArmCommentsStudent[];
}

export interface CommentEntry {
  id: number;
  /** null = untouched, "" = cleared. */
  comment: string | null;
}

export interface StudentCommentsPayload {
  subjects: CommentEntry[];
  categories: CommentEntry[];
}

export interface ArmCommentsPayload {
  students: ({ studentId: number } & StudentCommentsPayload)[];
}

export interface MidtermPublishPayload {
  termId?: number;
  /** Last day of the mid-term, attendance is counted to (yyyy-MM-dd). Required; must fall within the term. */
  asOfDate: string;
}

export interface MidtermPublishResponse {
  message: string;
  publishedCount: number;
  asOfDate: string;
}

export interface ArmTeacherInputResponse {
  armId: number;
  ratingLegend: RatingLegendEntry[];
  studentReports: ArmTeacherInputStudentReport[];
}

export interface StudentReport {
  schoolName: string;
  schoolLogo?: string | null;
  classTeacherName?: string | null;
  classTeacherSignature?: string | null;
  principalName?: string | null;
  principalSignature?: string | null;
  sessionName: string;
  studentId: number;
  studentName: string;
  className: string;
  totalSchoolDays: number;
  totalPresent: number;
  totalAbsent: number;
  totalSessions: number;
  sessionsPresent: number;
  sessionsAbsent: number;
  sessionsPerDay: 1 | 2;
  developments: StudentDevelopment[];
  ratingLegend: RatingLegendEntry[];
  subjectReports: SubjectReport[];
  overallPercentage: number;
  classTeacherComment: string | null;
  principalComment: string | null;
  principalCommentTitle: string;
  nextTermBegins: string;
}

export interface BranchReport {
  branchId: number;
  branchName: string;
  BranchHeadName: string;
  numberOfClassArm: number;
  numberOfClassTeacherSubmitted: number | null;
  numberOfPendingApprovals: number | null;
}

export interface AllBranchesReport {
  totalBranchesInSchool: number;
  totalArmsInSchool: number;
  totalPendingArmSubmission: number;
  totalArmSubmitted: number;
  totalPublishedReport: number;
  branchReports: BranchReport[];
}

export interface BranchArmReport {
  classId: number;
  armId: number;
  classArmName: string;
  classTeacherName: string;
  classTeacherId: number | null;
  numberOfSubjects: number;
  numberOfSubmittedSubjects: number;
  status: string;
  numberOfEditRequest: number;
  classArmReportId: number | null;
}

export interface BranchArmReportResponse {
  totalArms: number;
  totalPendingSubmissions: number;
  totalCompletedSubmissions: number;
  branchArmReportResponseDtos: BranchArmReport[];
}

export interface Level {
  branchId: number;
  branchName: string;
  classLevels: ClassLevel[];
}

export interface Role {
  roleId: number;
  roleName: string;
  totalUsers: number;
}

export interface BranchDto {
  branchId: number;
  roleIds: number[];
}

export interface Staff {
  staffId: number;
  fullName: string;
  email: string;
  roleName: string | null;
  status: "ACTIVE" | "INACTIVE" | "PENDING";
  branchName: string;
  lastLogin: Date;
}

export interface UpdateBranchPayload {
  branchId: number;
  name: string;
  address: string;
}

/** PUT /schools while the school is still being onboarded (the token has no schoolId yet). */
export interface OnboardingSchoolUpdatePayload {
  schoolId?: number;
  adminId?: number;
  firstName?: string;
  lastName?: string;
  schoolName?: string;
  schoolSize?: string;
  role?: string;
  country: string;
  currency?: string;
}

export interface updateSchoolPayload {
  schoolId: number;
  logo: string;
  adminId: number;
  schoolName: string;
  firstName: string;
  lastName: string;
  motto: string;
  phoneNumber?: number;
  country: string;
  currency: string;
  timezone: string;
}

export type NewBranchForm = {
  id: string;
  branchName: string;
  address: string;
  levels: string[];
  isSubmitting: boolean;
};

export type SchoolStructurePayload = {
  name: string;
  currentTerm: string;
  firstTermStartDate?: string;
  firstTermEndDate?: string;
  secondTermStartDate?: string;
  secondTermEndDate?: string;
  thirdTermStartDate?: string;
  thirdTermEndDate?: string;
  branchesAndLevelsDtos: {
    branchId: number;
    levels: string[];
  }[];
};

export interface AssessmentPayloadItem {
  name: string;
  weight: number;
  assessmentType: string;
  /** New components default to false when omitted; existing ones keep their current value. */
  includeInMidterm?: boolean;
  /** Existing component this entry updates (from the setup GET). Send it so renames keep their scores. */
  id?: number;
}

export interface AssessmentDefaultPayload {
  branchId?: number;
  branchSpecific?: boolean;
  assessments: AssessmentPayloadItem[];
}

export interface AssessmentPayload {
  branchId?: number;
  branchSpecific?: boolean;
  levelType?: LevelType;
  assessments: AssessmentPayloadItem[];
}

export interface MidtermAssessmentPayload {
  assessmentIds: number[];
  includeInMidterm: boolean;
}

export interface GradingDefaultPayload {
  branchId?: number;
  branchSpecific?: boolean;
  gradingDtoList: {
    grade: string;
    upperLimit: number;
    lowerLimit: number;
    remark: string;
  }[];
}

export interface GradingPayload {
  branchId?: number;
  branchSpecific?: boolean;
  levelType?: LevelType;
  gradingDtoList: {
    grade: string;
    upperLimit: number;
    lowerLimit: number;
    remark: string;
  }[];
}

export interface AdmissionNumberPayload {
  prefix: string;
  numberFormat: string;
  startingNumber: number;
  padding: number;
  includeClassOfEntry: boolean;
  separator: string;
}

export interface AdmissionNumberResponse {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  prefix: string;
  numberFormat: string;
  startingNumber: number;
  padding: number;
  includeClassOfEntry: boolean;
  separator: string;
  schoolId: number;
}

export interface LevelTab {
  label: string;
  levelId: number;
  levelType: string;
}

export interface AssessmentRow {
  id?: number;
  name: string;
  weight: string;
  includeInMidterm?: boolean;
}
export interface GradeRow {
  grade: string;
  upperLimit: string;
  lowerLimit: string;
  remark: string;
}

export interface BranchFormPanelProps {
  branchId: number;
  isActive: boolean;
  levelTabs: LevelTab[];
}

export interface LevelTabsContainerProps {
  levels: ClassLevel[];
  activeLevel: ClassLevel | null;
  setActiveLevel: (level: ClassLevel) => void;
  branchId?: number;
  branchSpecific?: boolean;
}

export interface ClassLevel {
  id: number;
  levelName: string;
  levelType: "CRECHE" | "KINDERGARTEN" | "NURSERY" | "PRIMARY" | "JUNIOR_SECONDARY" | "SENIOR_SECONDARY";
  classNamePrefix: string;
  classStart: number;
  classEnd: number;
}

export interface ClassLevelWithBranch {
  branchId: number;
  id: number;
  levelName: string;
  levelType: "CRECHE" | "KINDERGARTEN" | "NURSERY" | "PRIMARY" | "JUNIOR_SECONDARY" | "SENIOR_SECONDARY";
  classNamePrefix: string;
  classStart: number;
  classEnd: number;
}

export interface BranchLevels {
  branchId: number;
  branchName: string;
  classLevels: ClassLevel[];
}

export interface ClassInLevelDetails {
  levelId: number;
  classId: number;
  className: string;
  subjects: { name: string; id: number }[];
  arms: { name: string; id: number }[];
  departments: { departmentId: number; departmentName: string; subjects: { name: string; id: number }[] }[];
}

export interface ClassInLevel {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  name: string;
  levelId: number;
  branchId: number;
  schoolId: number;
}

export interface EditRequestResponseTypes {
  editRequestId: number;
  teacherName: string;
  classArmName: string;
  subjectName: string;
  reason: string;
  additionalDetails: string;
  sessionName: string;
  termName: string;
  dateCreated?: string;
  isApproved: boolean;
  teacherEmail: string;
}

export type UpdateAcademicPayload = {
  name: string;
  currentTerm: string;
  firstTermStartDate: string;
  firstTermEndDate: string;
  secondTermStartDate: string;
  secondTermEndDate: string;
  thirdTermStartDate: string;
  thirdTermEndDate: string;
};

export interface AcademicSession {
  id: number;
  name: string;
  isActive: boolean;
  schoolId: number;
  currentTerm: string;
  firstTermStartDate?: string;
  firstTermEndDate?: string;
  secondTermStartDate?: string;
  secondTermEndDate?: string;
  thirdTermStartDate?: string;
  thirdTermEndDate?: string;
}

export interface UpdateAdmissionNumber {
  prefix: string;
  numberFormat: string;
  startingNumber: number;
  padding: number;
  includeClassOfEntry: boolean;
  separator: string;
}

export interface UpdateGradingDefaultPayload {
  branchId: number;
  levelIds: [];
  gradingDtoList: {
    grade: string;
    upperLimit: number;
    lowerLimit: number;
    remark: string;
  }[];
}

export interface ResultCalculationPayload {
  levelId: number;
  academicSessionId: number;
  calculationMethod: "THIRD_TERM_ONLY" | "CUMULATIVE";
  promotionType: "PROMOTE_ALL" | "MANUAL" | "BY_PERFORMANCE";
  minimumOverallPercentage: number;
  minimumPassGrade: string;
  requiredSubjectIds: number[];
}

export interface ResultSubmissionPayload {
  termsDeadline: {
    termId: number;
    openDate: string;
    closeDate: string;
    autoLockAfterDeadline: boolean;
  }[];
}

export interface UpdateSubmissionDeadlinePayload {
  termsDeadline: {
    termId: number;
    openDate: string;
    closeDate: string;
    autoLockAfterDeadline: boolean;
  }[];
}

export interface TermDeadlineState {
  openDate: DateRange | undefined;
  closeDate: DateRange | undefined;
  autoLockAfterDeadline: boolean;
}

export type CommentAuthorTitle = "PRINCIPAL" | "HEAD_MASTER" | "HEAD_MISTRESS" | "HEAD_OF_SCHOOL" | "HEAD_TEACHER";

export interface PrincaleCommentPayload {
  levelId?: number;
  authorTitle?: CommentAuthorTitle;
  rows: {
    minPercentage: number;
    maxPercentage: number;
    comment: string;
  }[];
}

export interface SchoolGrading {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  grade: string;
  upperLimit: number;
  lowerLimit: number;
  remark: string;
  levelId: number;
  branchId: number;
  schoolId: number;
  isDefault: boolean;
}

export interface Levelsubject {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  name: string;
  branchId: number;
  schoolId: number;
}

export interface UpdateGradingDefaultPayload {
  branchId: number;
  levelIds: [];
  gradingDtoList: {
    grade: string;
    upperLimit: number;
    lowerLimit: number;
    remark: string;
  }[];
}

export interface ResultCalculationPayload {
  levelId: number;
  academicSessionId: number;
  calculationMethod: "THIRD_TERM_ONLY" | "CUMULATIVE";
  promotionType: "PROMOTE_ALL" | "MANUAL" | "BY_PERFORMANCE";
  minimumOverallPercentage: number;
  minimumPassGrade: string;
  requiredSubjectIds: number[];
}

export interface UpdateResultCalculationPayload {
  calculationMethod: "THIRD_TERM_ONLY" | "CUMULATIVE";
  promotionType: "PROMOTE_ALL" | "MANUAL" | "BY_PERFORMANCE";
  minimumOverallPercentage: number;
  minimumPassGrade: string;
  requiredSubjectIds: number[];
}

export interface TermDeadlineState {
  openDate: DateRange | undefined;
  closeDate: DateRange | undefined;
  autoLockAfterDeadline: boolean;
}

export interface PrincaleCommentPayload {
  levelId?: number;
  authorTitle?: CommentAuthorTitle;
  rows: {
    minPercentage: number;
    maxPercentage: number;
    comment: string;
  }[];
}

export interface SchoolGrading {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  grade: string;
  upperLimit: number;
  lowerLimit: number;
  remark: string;
  levelId: number;
  branchId: number;
  schoolId: number;
  isDefault: boolean;
}

export interface Levelsubject {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  name: string;
  branchId: number;
  schoolId: number;
}

export interface StudentCumulative {
  studentId: number;
  studentName: string;
  firstTermPercentage: number;
  secondTermPercentage: number;
  thirdTermPercentage: number;
  cumulativePercentage: number;
  suggestion?: "PROMOTE" | "REPEAT";
  decision?: string;
}

export interface CumulativeReport {
  studentCumulative: StudentCumulative[];
  status: "APPROVED" | "NOT_SUBMITTED" | "PENDING_APPROVAL" | "EDIT_REQUEST";
  levelId: number;
}

export interface PromotionBySubjectStudent {
  subjectId: number;
  subjectName: string;
  score: number;
}

export interface PromotionBySubjectReport {
  studentId: number;
  studentName: string;
  subjects: PromotionBySubjectStudent[];
  total: number;
  percentage: number;
}

export interface PromotionBySubjectReportResponse {
  levelId: number;
  students: PromotionBySubjectReport[];
  stats: {
    promoted: number;
    repeated: number;
    pending: number;
  };
}

export interface ResultSettings {
  academicSessionId: number;
  calculationMethod: string;
  classId: number;
  id: number;
  minimumOverallPercentage: number;
  minimumPassGrade: string;
  promotionType: "BY_PERFORMANCE" | "PROMOTE_ALL" | "MANUAL";
  requiredSubjectIds: number[];
}

export interface AssessmentType {
  id: number;
  name: string;
  assessmentType: string;
  weight: number;
  includeInMidterm?: boolean;
}

export interface AssessmentResponse {
  assessments: AssessmentType[];
  totalWeight: number;
}

export interface PrincipalsComment {
  comment: string;
  id: number;
  levelId: number;
  maxPercentage: number;
  minPercentage: number;
}

export interface PrincipalCommentByLevel {
  levelId: number;
  authorTitle: CommentAuthorTitle;
  commentLabel: string;
  rows: PrincipalsComment[];
}

export interface Arm {
  armId: number;
  armName: string;
  classId: number;
}

export interface SubjectTeaching {
  subjectId: number;
  subjectName: string;
  arms: Arm[];
}

export interface ClassTeacherArm {
  armId: number;
  armName: string;
  studentCount: number;
  active: boolean;
}

export interface StaffBranch {
  branchId: number;
  branchName: string;
  roleNames: string[];
  subjectTeachings: SubjectTeaching[];
  classTeacherArms: ClassTeacherArm[];
  permissions: [
    {
      moduleName: string;
      permissions: string[];
    },
  ];
}

export interface AllSubjects {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  name: string;
  branchId: number;
  schoolId: number;
}

export interface Department {
  departmentId: number;
  name: string;
  levelId: number;
  classId: number;
  subjects: string[];
}

export interface DepartmentResponse {
  branchId: number;
  branchName: string;
  departments: Department[];
}

export interface CreateDepartmentSubjectPayload {
  departmentName: string;
  subjectNames: string[];
  branchId?: number;
  branchSpecific?: boolean;
}

export interface DepartmentWithSubjects {
  departmentId: number;
  name: string;
  levelId: number;
  classId: number;
  subjects: { subjectId: number; subjectName: string; fromDepartment: boolean }[];
}

export interface ArmDetails {
  branchId: number;
  id: number;
  levelId: number;
  name: string;
  schoolId: number;
}

export interface OnboardingStepsType {
  stepNumber: number;
  title: string;
  description: string;
  completed: boolean;
}

export interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  link?: string;
}

export interface AssignedArm {
  id: number;
  uuid: string;
  active: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  name: string;
  classId: number;
  levelId: number;
  departmentId: number;
  branchId: number;
  schoolId: number;
}
export interface UpdatePrincipaleCommentPayload {
  levelId: number;
  authorTitle?: CommentAuthorTitle;
  rows: {
    commentId?: number;
    minPercentage: number;
    maxPercentage: number;
    comment: string;
  }[];
}
