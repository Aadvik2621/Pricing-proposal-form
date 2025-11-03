import { SiteData } from "./site";
import { EventDetails } from "./event";
import { Comment, FormHistory, ProposalStatus, AdminAction, Notification } from "./comments";

export type RequirementType = "Medu ERS" | "Medu Clinic" | "Medu Alert" | "Medu H" | "Event";

export interface BaseFormData {
  // Basic Information
  preparedBy: string;
  email: string;
  customerName: string;
  customerSegment: string;
  requirementTypes: RequirementType[];
  vehicleCondition: string;
  
  // Event Details (if Event type is selected)
  eventDetails?: EventDetails;
  // Medu Alert specific data
  meduAlert?: {
    clientCompanyName?: string;
    employeesCovered?: number;
    ratePerPerson?: number;
    durationYears?: number;
    discountPercent?: number;
    baseTotal?: number;
    discountValue?: number;
    netTotal?: number;
    grandTotal?: number;
  };

  // Medu Clinic specific data
  meduClinic?: {
    clientCompanyName?: string;
    siteName?: string;
    employeesAtSite?: number;
    contractStartDate?: string;
    contractEndDate?: string;
    contractDurationMonths?: number;
    numberOfShifts?: number;
    shifts?: { doctorsPerShift: number; nursesPerShift: number }[];
    selectedEquipment?: string[];
    equipmentCostsSum?: number;
    discountPercent?: number;
    finalRevenue?: number;
    state?: string;
    city?: string;
    otherCity?: string;
    area?: string;
    contractDurationDays?: number;
    contractDurationHuman?: string;
  };
  
  // Sites
  sites: SiteData[];
  
  // Financial Summary
  totalRevenue: number;
  totalMonthlyRevenue: number;
  discountPercent: string;
  discountAmount: number;
  finalRevenue: number;
  finalMonthlyRevenue: number;
  
  // Additional Information
  termsOfPayment: string;
  riskFactors: string;
}

export interface EditableProposalData extends BaseFormData {
  lastModified?: string;
  version?: number;
}

export interface ProposalFormDataV2 extends EditableProposalData {}

export interface ProposalSubmissionV2 extends BaseFormData {
  id: string;
  sites: SiteData[];
  comments: Comment[];
  formHistory: FormHistory[];
  status: ProposalStatus;
  adminActions: AdminAction[];
  version: number;
  userId: string;
  submittedAt?: string;
  lastUpdated?: string;
  lastModified?: string;
  history?: FormHistory[];
  notifications: Notification[];
}
