import { getClientCleaningStatistics } from "./client-cleaning-statistics.js";
import { getAssignmentReviewForTask, getAssignmentReview, listAssignmentReviews, postAssignmentReview } from "./cleaning-assignment-reviews.js";
import { getOwnerCleaningAssignmentExemption, setOwnerCleaningAssignmentExemption } from "./cleaning-assignment-exemptions.js";
import "./load-env.js";

import cors from "cors";
import express from "express";
import {
  BookingStatus,
  CleaningAuditDecision,
  CleaningAvailabilityType,
  CoinReason,
  Prisma,
  ResourceType
} from "@prisma/client";
import { z } from "zod";
import {
  getUserAcControllerContext,
  listAllDevices,
  listPrivilegedAcRooms,
  sendAcCommand,
  sendAcCommandToRoom
} from "./ac-controller.js";
import {
  dismissAcComfortAlert,
  getAcComfortPublicStatus,
  submitAcComfortVote,
  type AcComfortPublicStatus
} from "./ac-comfort-votes.js";
import {
  dismissHostelBookingAlert,
  dismissHostelBookingAlertsForBooking,
  notifyHostelBookingConfirmed,
  notifyHostelBookingCreated,
  notifyHostelBookingPaid
} from "./hostel-booking-notifications.js";
import {
  businessTodayKey,
  classifyHostelGuestStayBucket,
  formatHostelBookingDateKey,
  hostelStayNights,
  isHostelShortTermContractCode
} from "./hostel-booking-dates.js";
import { appendControllerHistoryEntry, listControllerHistory } from "./controller-history.js";
import { getUserAirFryerContext, startAirFryerUse } from "./airfryer-controller.js";
import { getUserMicrowaveContext, startMicrowaveUse } from "./microwave-controller.js";
import {
  canViewCookerPhoto,
  getCookerPhotoAbsolutePath,
  getUserCookerContext,
  listCookerDevices,
  sendManagerCookerCommand,
  startCookerUse,
  stopCookerUse,
  sweepForgottenCookerSessions,
  createCookerReservation,
  cancelCookerReservation,
  listCookerInspectionsForStaff,
  issueStaffCookerInspectionTicket
} from "./cooker-controller.js";
import {
  getGooglePortalClientConfig,
  getManagerPermissions,
  getStaffName,
  listStaffAccess,
  removeStaffAccess,
  requirePortalRole,
  resolveGooglePortalLogin,
  resolvePortalLogin,
  setManagerPermissions,
  updateSelfName,
  upsertStaffAccess
} from "./staff-access.js";
import {
  adminSetPortalPassword,
  changePortalPassword,
  createPortalPassword,
  hasStoredPortalPassword,
  loginWithPortalPassword,
  setPortalPassword,
  upsertStoredPassword,
  verifyStoredPortalPassword
} from "./portal-auth.js";
import { confirmPortalPasswordReset, requestPortalPasswordReset } from "./portal-password-reset.js";
import { getAccountLockOverride, setAccountLockOverride } from "./account-lock-overrides.js";
import { getClientGroupContext, getGroupMessages, markGroupRead, postGroupMessage } from "./group-support.js";
import { VAPID_PUBLIC_KEY, savePushSubscription, deletePushSubscription, sendPushToEmail } from "./push.js";
import { getCleaningRewardSettings, updateCleaningRewardSettings } from "./cleaning-reward-settings.js";
import { runCleaningHeroAwards } from "./cleaning-hero-awards.js";
import {
  buildBirthdayBenefitsSummary,
  isClientBirthMonth
} from "./birthday-benefits.js";
import { runBirthdayCoinGrants } from "./birthday-coin-grants.js";
import {
  getPortalVisitAnalytics,
  purgeOldPortalVisits,
  recordPortalVisit
} from "./portal-visits.js";
import { getManagerFridgeDrainSchedule, upsertFridgeDrainCleaningDate } from "./fridge-drain-schedule.js";
import {
  exportDatabaseToGoogleSheet,
  getDatabaseBackupStatus,
  restoreDatabaseFromGoogleSheet
} from "./db-backup-sheets.js";
import { getPortalUxSettings, updatePortalUxSettings } from "./portal-ux-settings.js";
import { purgePortalCloudflareCache } from "./cloudflare-cache.js";
import { getAiManagerUsageAnalytics, getAiUsageAnalytics } from "./ai-usage.js";
import { captureMonthlyBedOccupancy, getBedOccupancyHistory } from "./bed-occupancy.js";
import { getChatAttachmentForViewer } from "./chat-attachments.js";
import {
  createGuideSchema,
  createResidentGuide,
  deleteResidentGuide,
  listResidentGuidesPublic,
  updateGuideSchema,
  updateResidentGuide
} from "./resident-guides.js";
import { calculateRentBreakdown, computePrepaidNextPaymentEstimate } from "./calculation-engine.js";
import { calculateRentBreakdownForBillingMonth } from "./monthly-rent-breakdown.js";
import {
  clearRentComponentUnpaid,
  getRentComponentUnpaid,
  hasAnyUnpaidComponent,
  hasUnpaidAddOnComponents,
  upsertRentComponentUnpaid,
  type RentComponentUnpaid
} from "./monthly-rent-component-unpaid.js";
import { isPrepaidRentCovered } from "./prepaid-plan-rent-display.js";
import {
  managerGetPrepaidPackageBilling,
  managerUpsertPrepaidPackageBilling,
  managerConfirmPrepaidPackageBilling,
  managerNotifyPrepaidPackageBilling,
  getConfirmedPrepaidBillingForResident
} from "./manager-prepaid-package.js";
import { applyPrepaidBreakdownOverridesToEstimate } from "./prepaid-breakdown-overrides.js";
import type { PrepaidBreakdownOverrides } from "./prepaid-breakdown-overrides.js";
import {
  clearMonthlyRentBreakdownOverride,
  getMonthlyRentBreakdownOverride,
  sanitizeMonthlyRentBreakdownOverrides,
  upsertMonthlyRentBreakdownOverride
} from "./monthly-rent-breakdown-overrides.js";
import { 
  createAutomaticFineForEmail,
  createCleaningAuditFineOnce,
  sendGmailReceipt,
  sendPaymentReceiptCustomerEmail,
  sendFineTicketEmail,
  syncClientsFromSheet,
  submitPublicRegistration,
  anyClientRowExistsForEmail,
  applyReferralRegistrationRewards,
  upsertPaidGuestBookingClient,
  readCachedClients,
  createAuthUrl,
  exchangeCodeForTokens,
  getActiveClientByEmail,
  getLatestClientRowForContractApprovalEnrichment,
  getLaundryAvailabilityForMachine,
  getLaundryBookingContextForEmail,
  getCoinsForEmail,
  getFinesForEmail,
  getManagerClients,
  getManagerInactiveClients,
  getManagerFines,
  getMemberTierAnalytics,
  disputeFine,
  managerAdjustCoins,
  managerCreatePaymentReceipt,
  managerCreateManualPaymentReceipt,
  resolveAccountNextPaymentDate,
  managerCreateFine,
  managerResolveFineDispute,
  payFineByCoins,
  getPaymentsForEmail,
  getLaundryBookingsForEmail,
  getLaundryBookingsForEmailWithOptions,
  getActiveLaundryBooking,
  listLaundryCalendarsWithEvents,
  getConfiguredLaundryMachines,
  upgradeCozoroMemberByCoins,
  readCachedCoins,
  readCachedFines,
  readCachedPayments,
  createLaundryBooking,
  cancelLaundryBooking,
  staffDeleteLaundryBooking,
  syncCoinsFromSheet,
  syncFinesFromSheet,
  syncPaymentsFromSheet,
  updateCoinSheetEntry,
  deleteCoinSheetEntry,
  updateClientColumns,
  updateClientColumnsByRowNumber,
  uploadFineImageToDrive,
  updateFineSheetEntry,
  deleteFineSheetEntry,
  updateLaundryBookingEntry,
  updateLaundryMachineSettings,
  setLaundryMachineMaintenanceMode,
  updatePaymentSheetEntry,
  setAccountNextPaymentForEmail,
  deletePaymentSheetEntry,
  readCachedMaintenance,
  reportMaintenanceTicket,
  startMaintenanceSyncInterval,
  syncMaintenanceFromSheet,
  updateMaintenanceTicket,
  extendClientContract,
  transferClientContract,
  resolveContractExtensionSubmission,
  extractContractExtensionTermsFromRow,
  mergeExtensionTermsSnapshot,
  listChangedExtensionTermFields,
  CLIENT_BED_COLUMN,
  CLIENT_BRANCH_COLUMN,
  CLIENT_CONTRACT_END_COLUMN,
  CLIENT_NAME_COLUMN,
  CONTRACT_CODE_COLUMN,
  normalizeClientBranch,
  getClientBranchValue,
  MAINTENANCE_STATUS_COLUMN,
  MAINTENANCE_MECHANIC_EMAIL_COLUMN,
  MAINTENANCE_SOLVED_AT_COLUMN,
  MAINTENANCE_REPAIR_TIME_COLUMN,
  MAINTENANCE_SATISFACTION_COLUMN,
  MAINTENANCE_FEEDBACK_COLUMN,
  logMicrowaveUse,
  getDuplicateActiveClients,
  appendCheckoutSheetRow,
  awardVentHammerGameCoinsToSheet
} from "./google-sheets.js";
import {
  checkProspectReferralEligibility,
  getProspectAssistantPublicSettings,
  getProspectBedAvailability,
  getResidentTransferBedOptions,
  resolveLongTermListPriceForBed,
  updateProspectAssistantSettings,
  validateContractTransferTarget
} from "./prospect-assistant.js";
import {
  getWebLeadConversation,
  listWebLeadConversations,
  syncWebLeadTurn,
  updateWebLeadStatus
} from "./web-leads.js";
import {
  approveDonationRequest,
  DonationError,
  dispatchDonationFollowUps,
  getDonationRequest,
  ingestDonationFromWebLead,
  listDonationRequests,
  quoteDonationCoupon,
  redeemDonationCoupon,
  rejectDonationRequest,
  releaseDonationCoupon,
  resendDonationCouponEmail,
  setDonationEventDate,
  upsertDonationRequest
} from "./donation-partnerships.js";
import { normalizeDonationType, parseEventDate } from "./donation-partnership-logic.js";
import {
  deleteStayPromoCode,
  listStayPromoCodes,
  quoteStayPromoCode,
  redeemStayPromoCode,
  releaseStayPromoCode,
  StayPromoError,
  upsertStayPromoCode
} from "./stay-promo-codes.js";
import type {
  ContractExtensionNegotiation,
  ContractExtensionTermsSnapshot
} from "./google-sheets.js";
import type { ReferralProgramSettings } from "./referral-program.js";
import { getBranchRegistrationClosedError, getBranchAutomationClosedError } from "./branch-closure.js";
import {
  getMetaAiCustomInstructions,
  getMetaAiKnowledgeStatus,
  isMetaAiKnowledgeAdmin,
  requireMetaAiKnowledgeAdmin,
  startMetaAiKnowledgeSyncScheduler,
  syncMetaAiKnowledgeDocument
} from "./meta-ai-knowledge-doc.js";
import {
  computeReferralCodeForEmail,
  getReferralProgramPublicMarketing,
  getReferralProgramSettings,
  quoteReferralOffer,
  resolveReferralForHostelImport,
  resolveReferralForNewRegistration,
  resolveReferrerFromCode,
  updateReferralProgramSettings
} from "./referral-program.js";


import {
  adminAssignCleaningTask,
  adminAutoAssignCleaningSlots,
  adminDismissMissedCleaningTask,
  adminRemoveCleaningTask,
  adminMarkMissedCleaningTaskFine,
  auditCleaningTask,
  completeCleaningTask,
  checkSelfAssignCleaningTask,
  getAdminCleaningCalendars,
  generateCleaningSchedule,
  getAvailableUsersForAdminSlot,
  getAdminCleaningTasks,
  getCleaningManagerReviewQueue,
  getCleaningOverviewForUser,
  getUserCleaningContext,
  CleaningReleaseConfirmationRequiredError,
  releaseCleaningTask,
  selfAssignCleaningTask,
  sweepOverdueCleaningTasks,
  sweepMonthlyEvasionPenalties,
  sweepLeftResidentCleaningSchedules,
  purgeResidentCleaningSchedule,
  purgeResidentCleaningScheduleIfIneligible,
  autoScheduleCleaningTasksByJob,
  setCleaningAvailability,
  setBulkCleaningAvailability,
  setCleaningAvailabilityWithDuties,
  getCleaningOptOutForEmail,
  setCleaningOptOut,
  cancelCleaningOptOut,
  upsertContractCleaningOptOut,
  recoverDeferredCleaningCalendarCreates,
  CleaningSwapError,
  getSwapCandidates,
  createSwapRequest,
  acceptSwapRequest,
  declineSwapRequest,
  cancelSwapRequest,
  getSwapRequestsForUser,
  flushDeferredCleaningCalendarCreates,
  getDeferredCleaningCalendarFlushChain
} from "./cleaning.js";

import {
  createCustomCorrectionReason,
  listActiveCorrectionReasons
} from "./cleaning-schedule-corrections.js";

import {
  getCleaningAutoSchedulerConfig,
  updateCleaningAutoSchedulerConfig
} from "./cleaning-scheduler-config.js";
import {
  buildCleaningPhotoUrl,
  canViewCleaningCompletionPhoto,
  canViewCleaningReferencePhoto,
  deactivateCleaningReferencePhoto,
  listCleaningReferencePhotos,
  listLearnedCleaningReferencePhotos,
  readCleaningPhotoBytes,
  resolveCleaningReferencePhotos,
  setCleaningCompletionPhotoExcludedFromReference,
  uploadCleaningReferencePhotos
} from "./cleaning-photos.js";
import {
  getCleaningAiBenchmarkReport,
  getCleaningAiBenchmarkSettings,
  updateCleaningAiBenchmarkSettings
} from "./cleaning-ai-benchmark.js";
import { logAction } from "./action-log.js";
import { prisma } from "./prisma.js";
import { getLaundryAwayDateRange } from "./laundry-away-date.js";
import { billingPeriodMonthForGateSession, markGateParkingTicketsPaidForBilling } from "./gate-parking-tickets.js";
import {
  terminateContract,
  getTerminationByEmail,
  getTerminationByMaHd,
  submitCheckOut,
  ensureCheckoutPhotosDir,
  checkoutPhotosDirPath,
  getCheckoutContext,
  verifyCheckoutPhotoAccess,
  assertResidentServiceBookingAllowed,
  sweepCheckoutAccountDeactivations,
  listCheckoutReviewCases,
  getCheckoutReviewCase,
  archiveCheckoutReviewCase,
  sendCheckoutReviewNotice
} from "./checkout.js";
import { getShortTermConfig, updateShortTermConfig } from "./short-term-config.js";
import {
  archiveHostelPendingBooking,
  getHostelArchivedIds,
  rejectHostelPendingBooking
} from "./hostel-pending-bookings.js";
import {
  createHostelStripePaymentReceipt,
  createHostelStripePaymentReceiptFromBooking,
  getStripeHostelPaymentDetail,
  listStripeHostelPayments,
  refundStripeHostelPayment
} from "./stripe-hostel-payments.js";
import { handleManagerAiChat, type AiChatMessage } from "./manager-ai-chat.js";
import {
  ensureAiManagerAccount,
  getAiManagerReport,
  getAiManagerStatus,
  listAiManagerActionLogs,
  listAiManagerReports,
  maybeRunScheduledAiManagerTick,
  readAiManagerConfig,
  runAiManagerTick,
  updateAiManagerSettings
} from "./ai-manager.js";
import {
  listAiManagerFeedback,
  upsertAiManagerActionFeedback
} from "./ai-manager-feedback.js";
import {
  acknowledgeAiManagerInboxItem,
  closeAiManagerInboxTopic,
  getAiManagerInboxSummary,
  markAiManagerInboxRead,
  reopenAiManagerInboxTopic,
  replyAiManagerInboxItem,
  resolveAiManagerInboxChoice
} from "./ai-manager-inbox.js";
import { handleResidentPortalAiChat, type ResidentPortalAiMessage } from "./resident-portal-ai-chat.js";
import { generateManagerSupportReplyDraft } from "./resident-support-ai.js";
import { getVentHammerRedeemToday, markVentHammerRedeemedToday } from "./vent-hammer-redeem-guard.js";
import {
  managerGetDepositRefundPreview,
  managerSendDepositRefundEmail
} from "./manager-deposit-refund.js";
import {
  getBedOverrides,
  getDiscounts,
  upsertBedOverride,
  deleteBedOverride,
  upsertDiscount,
  deleteDiscount,
  getAllBranchPricingSettings,
  getBranchPricingSettings,
  upsertBranchPricingSettings,
  getBedParkingFeeOverrides,
  upsertBedParkingFeeOverride,
  deleteBedParkingFeeOverride,
  listParkingPricingTiers,
  upsertParkingPricingTier,
  deleteParkingPricingTier,
  resolveParkingTierChoicesForBed,
  type TermType
} from "./pricing-config.js";
import { createWriteStream } from "node:fs";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";


import {
  getGroupUnreadCounts,
  getResidentSupportConversation,
  getSupportConversationById,
  isPrivilegedSupportOperator,
  listManagerInbox,
  clearAllResidentNotificationCaches,
  listResidentSupportNotifications,
  listStaffSupportNotifications,
  invalidateStaffSupportNotificationCache,
  markSupportConversationRead,
  ownerDeleteSupportConversation,
  ownerDeleteSupportMessage,
  postOperatorSupportMessage,
  postOperatorSupportMessageToResident,
  dispatchCleaningReminderPushes,
  dispatchLaundryReminderPushes,
  postResidentSupportMessage,
  tryAppendAssistantAfterResidentMessage,
  updateSupportConversationStatus
} from "./support.js";


const app = express();
const port = Number(process.env.PORT) || 4000; // AntiGravity: Use env PORT if available, default to 4000
const GUEST_AUTH_RATE_PATH = path.join(process.cwd(), "data", "guest-auth-rate.json");
const CONTRACT_APPROVALS_PATH = path.join(process.cwd(), "data", "contract-approvals.json");
const BRANCH_BROADCASTS_PATH = path.join(process.cwd(), "data", "branch-broadcasts.json");
const PAYMENT_REQUIREMENT_NOTICES_PATH = path.join(process.cwd(), "data", "payment-requirement-notices.json");
const GUEST_AUTH_MIN_INTERVAL_MS = 60 * 1000;
const GUEST_AUTH_MAX_PER_EMAIL_PER_HOUR = 3;
const GUEST_AUTH_MAX_PER_EMAIL_PER_DAY = 10;
const GUEST_AUTH_MAX_PER_IP_PER_HOUR = 10;

const cleaningSweepIntervalMs = Number(process.env.CLEANING_SWEEP_INTERVAL_MS ?? 15 * 60 * 1000);
const backgroundCleaningSweepEnabled = process.env.ENABLE_CLEANING_SWEEP === "true";
const cleaningSweepOnStartup = process.env.CLEANING_SWEEP_ON_STARTUP === "true";
let overdueCleaningSweepRunning = false;
const cleaningReminderPushIntervalMs = Number(process.env.CLEANING_REMINDER_PUSH_INTERVAL_MS ?? 60 * 60 * 1000);
const laundryReminderPushIntervalMs = Number(process.env.LAUNDRY_REMINDER_PUSH_INTERVAL_MS ?? 5 * 60 * 1000);

const autoScheduleIntervalMs = Number(process.env.AUTO_SCHEDULE_INTERVAL_MS ?? 60 * 60 * 1000); // default 1 hour
let autoScheduleRunning = false;
const WRITE_GUARD_DEFAULT_WINDOW_MS = Number(process.env.WRITE_GUARD_DEFAULT_WINDOW_MS ?? 8000);
const writeGuardInFlightKeys = new Set<string>();
const writeGuardRecentKeys = new Map<string, number>();
type PendingContractApproval = {
  id: string;
  type: "registration" | "extension" | "transfer";
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  /** Optional note when recovered / already-applied. */
  reviewNote?: string;
  clientSignatureDataUrl?: string;
  clientSignatureTimestamp?: string;
  registration?: Record<string, any>;
  referralRewards?: {
    newUserCoins: number;
    referrerCoins: number;
    referrerMaHd: string;
  } | null;
  /** Partnership stay coupon consumed by this registration. Released if the request is rejected. */
  donationCoupon?: {
    code: string;
    discountVnd: number;
  } | null;
  /** Staff promo code consumed by this registration. Released if the request is rejected. */
  stayPromo?: {
    code: string;
    discountVnd: number;
  } | null;
  extension?: {
    email: string;
    extensionMonths: number;
    newContractEndDate?: string;
    newContractStartDate?: string;
    /** Sheet contract end date before this extension (dd/mm/yyyy). */
    previousContractEndDate?: string;
    branchId?: string;
    bedNumber?: number | null;
    residentName?: string;
    contractCode?: string;
    /** Locked at resident submit time — drives birth-month ×2 coin bonus on approve. */
    birthMonthBonus?: boolean;
    baseline?: ContractExtensionTermsSnapshot;
    proposed?: ContractExtensionTermsSnapshot;
    negotiation?: ContractExtensionNegotiation;
  };
  transfer?: {
    email: string;
    previousBranchId: string;
    previousBedNumber: number | null;
    newBranchId: string;
    newBedNumber: number;
    contractEndDate: string;
    residentName?: string;
    contractCode?: string;
  };
};
type ContractApprovalsFile = { approvals: PendingContractApproval[] };
type BranchBroadcastNotice = {
  id: string;
  branch: "D2" | "D7";
  title: string;
  body: string;
  sentAt: string;
  sentBy: string;
  recipientEmails: string[];
  readBy: string[];
};
type BranchBroadcastsFile = { notices: BranchBroadcastNotice[] };
type PaymentRequirementNotice = {
  id: string;
  title: string;
  body: string;
  sentAt: string;
  sentBy: string;
  recipientEmails: string[];
  readBy: string[];
};
type PaymentRequirementNoticesFile = { notices: PaymentRequirementNotice[] };

async function readContractApprovals(): Promise<ContractApprovalsFile> {
  try {
    const raw = await readFile(CONTRACT_APPROVALS_PATH, "utf8");
    const parsed = JSON.parse(raw) as ContractApprovalsFile;
    return { approvals: Array.isArray(parsed.approvals) ? parsed.approvals : [] };
  } catch {
    return { approvals: [] };
  }
}

async function writeContractApprovals(file: ContractApprovalsFile): Promise<void> {
  await mkdir(path.dirname(CONTRACT_APPROVALS_PATH), { recursive: true });
  await writeFile(CONTRACT_APPROVALS_PATH, JSON.stringify(file, null, 2), "utf8");
}

async function readBranchBroadcasts(): Promise<BranchBroadcastsFile> {
  try {
    const raw = await readFile(BRANCH_BROADCASTS_PATH, "utf8");
    const parsed = JSON.parse(raw) as BranchBroadcastsFile;
    return { notices: Array.isArray(parsed.notices) ? parsed.notices : [] };
  } catch {
    return { notices: [] };
  }
}

async function writeBranchBroadcasts(file: BranchBroadcastsFile): Promise<void> {
  await mkdir(path.dirname(BRANCH_BROADCASTS_PATH), { recursive: true });
  await writeFile(BRANCH_BROADCASTS_PATH, JSON.stringify(file, null, 2), "utf8");
}

async function readPaymentRequirementNotices(): Promise<PaymentRequirementNoticesFile> {
  try {
    const raw = await readFile(PAYMENT_REQUIREMENT_NOTICES_PATH, "utf8");
    const parsed = JSON.parse(raw) as PaymentRequirementNoticesFile;
    return { notices: Array.isArray(parsed.notices) ? parsed.notices : [] };
  } catch {
    return { notices: [] };
  }
}

async function writePaymentRequirementNotices(file: PaymentRequirementNoticesFile): Promise<void> {
  await mkdir(path.dirname(PAYMENT_REQUIREMENT_NOTICES_PATH), { recursive: true });
  await writeFile(PAYMENT_REQUIREMENT_NOTICES_PATH, JSON.stringify(file, null, 2), "utf8");
}

function pendingApprovalEmail(item: PendingContractApproval): string {
  return String(
    item.extension?.email ?? item.transfer?.email ?? item.registration?.email ?? ""
  )
    .trim()
    .toLowerCase();
}

function hasPendingContractApprovalForEmail(
  approvals: PendingContractApproval[],
  email: string
): boolean {
  const normalized = email.trim().toLowerCase();
  return approvals.some(
    (entry) =>
      entry.status === "pending" &&
      (entry.type === "extension" || entry.type === "transfer") &&
      pendingApprovalEmail(entry) === normalized
  );
}

const extensionTermsPatchSchema = z
  .object({
    branchId: z.enum(["D2", "D7"]).optional(),
    bedNumber: z.number().int().positive().optional(),
    monthlyRentVnd: z.number().int().min(0).optional(),
    parkingFeeVnd: z.number().int().min(0).optional(),
    totalMonthlyVnd: z.number().int().min(0).optional(),
    depositVnd: z.number().int().min(0).optional(),
    paymentPlan: z.string().trim().optional(),
    extraTerms: z.string().trim().optional()
  })
  .strict();

function extensionNegotiationBothAgreed(negotiation?: ContractExtensionNegotiation): boolean {
  return Boolean(negotiation?.residentAgreedAt?.trim() && negotiation?.staffAgreedAt?.trim());
}

function formatExtensionTermFieldLabel(key: keyof ContractExtensionTermsSnapshot): string {
  switch (key) {
    case "branchId":
      return "Branch";
    case "bedNumber":
      return "Bed";
    case "monthlyRentVnd":
      return "Rent/mo";
    case "parkingFeeVnd":
      return "Parking";
    case "totalMonthlyVnd":
      return "Total/mo";
    case "depositVnd":
      return "Deposit";
    case "paymentPlan":
      return "Plan";
    case "extraTerms":
      return "Extras";
    default:
      return String(key);
  }
}

function formatExtensionTermFieldValue(key: keyof ContractExtensionTermsSnapshot, value: unknown): string {
  if (value == null) return "";
  if (key === "monthlyRentVnd" || key === "parkingFeeVnd" || key === "totalMonthlyVnd" || key === "depositVnd") {
    const n = Number(value);
    return Number.isFinite(n) ? n.toLocaleString("vi-VN") : String(value);
  }
  return String(value).trim();
}

function getExtensionBaselineAndProposed(item: PendingContractApproval): {
  baseline: ContractExtensionTermsSnapshot;
  proposed: ContractExtensionTermsSnapshot;
} {
  const extension = item.extension;
  const baseline = extension?.baseline ?? {};
  const proposed = extension?.proposed ?? baseline;
  return { baseline, proposed };
}

function extensionReadyForApproval(item: PendingContractApproval): boolean {
  if (item.type !== "extension") return true;
  const negotiation = item.extension?.negotiation;
  if (!negotiation) return true;
  return extensionNegotiationBothAgreed(negotiation);
}

async function validateExtensionBedIfChanged(input: {
  email: string;
  baseline: ContractExtensionTermsSnapshot;
  proposed: ContractExtensionTermsSnapshot;
}): Promise<void> {
  const branchId = normalizeClientBranch(String(input.proposed.branchId ?? input.baseline.branchId ?? "D2")) as "D2" | "D7";
  const bedNumber = input.proposed.bedNumber ?? input.baseline.bedNumber;
  if (bedNumber == null || bedNumber <= 0) return;

  const baselineBranch = normalizeClientBranch(String(input.baseline.branchId ?? ""));
  const baselineBed = input.baseline.bedNumber ?? null;
  if (baselineBranch === branchId && baselineBed === bedNumber) return;

  await validateContractTransferTarget({
    email: input.email,
    branchId,
    bedNumber
  });
}

async function executeClientContractTransfer(input: {
  email: string;
  newBranchId: "D2" | "D7";
  newBedNumber: number;
  ownerApprovedBy: string;
  clientSignatureDataUrl?: string;
  clientSignatureTimestamp?: string;
}) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const active = await getActiveClientByEmail(normalizedEmail);
  if (!active) {
    throw new Error("Could not find an active client record to transfer.");
  }

  await validateContractTransferTarget({
    email: normalizedEmail,
    branchId: input.newBranchId,
    bedNumber: input.newBedNumber
  });

  let listPricing: { listMonthlyPriceVnd: number } | undefined;
  const { monthlyPrice } = await resolveLongTermListPriceForBed(input.newBranchId, input.newBedNumber);
  if (monthlyPrice > 0) {
    listPricing = { listMonthlyPriceVnd: monthlyPrice };
  }

  const approvedAt = new Date().toISOString();
  await transferClientContract(
    normalizedEmail,
    { newBranchId: input.newBranchId, newBedNumber: input.newBedNumber },
    listPricing,
    {
      clientSignatureDataUrl: input.clientSignatureDataUrl,
      clientSignatureTimestamp: input.clientSignatureTimestamp,
      ownerApprovedBy: input.ownerApprovedBy.trim().toLowerCase(),
      ownerApprovedAt: approvedAt
    }
  );
}

function publicApprovalSummary(item: PendingContractApproval) {
  const registration = (item.registration ?? {}) as Record<string, any>;
  const extension = (item.extension ?? {}) as Record<string, any>;
  const transfer = (item.transfer ?? {}) as Record<string, any>;
  const isExtension = item.type === "extension";
  const isTransfer = item.type === "transfer";
  const details: Array<{ label: string; value: string }> = isTransfer
    ? [
        { label: "Resident", value: String(transfer.residentName ?? "") },
        { label: "Email", value: String(transfer.email ?? "") },
        { label: "From branch", value: String(transfer.previousBranchId ?? "") },
        { label: "From bed", value: String(transfer.previousBedNumber ?? "") },
        { label: "To branch", value: String(transfer.newBranchId ?? "") },
        { label: "To bed", value: String(transfer.newBedNumber ?? "") },
        { label: "Contract end", value: String(transfer.contractEndDate ?? "") },
        { label: "Code", value: String(transfer.contractCode ?? "") },
        { label: "Signed", value: String(item.clientSignatureTimestamp ?? "") },
        { label: "Submitted", value: String(item.submittedAt ?? "") }
      ]
    : isExtension
    ? [
        { label: "Resident", value: String(extension.residentName ?? registration.fullName ?? "") },
        { label: "Email", value: String(extension.email ?? registration.email ?? "") },
        { label: "Branch", value: String(extension.branchId ?? "") },
        { label: "Bed", value: String(extension.bedNumber ?? "") },
        { label: "Months", value: String(extension.extensionMonths ?? "") },
        { label: "Code", value: String(extension.contractCode ?? "") },
        { label: "Signed", value: String(item.clientSignatureTimestamp ?? "") },
        { label: "Submitted", value: String(item.submittedAt ?? "") }
      ]
    : [
        { label: "Full name", value: String(registration.fullName ?? "") },
        { label: "Email", value: String(registration.email ?? "") },
        { label: "Sex", value: String(registration.sex ?? "") },
        { label: "Phone", value: String(registration.phone ?? "") },
        { label: "Date of birth", value: String(registration.dateOfBirth ?? "") },
        { label: "Permanent address", value: String(registration.permanentAddress ?? "") },
        { label: "Government ID", value: String(registration.governmentId ?? "") },
        { label: "ID issued date", value: String(registration.idIssuedDate ?? "") },
        { label: "ID issued place", value: String(registration.idIssuedPlace ?? "") },
        { label: "Branch", value: String(registration.branchId ?? "") },
        { label: "Bed number", value: String(registration.bedNumber ?? "") },
        { label: "Contract start", value: String(registration.contractStartDate ?? "") },
        { label: "Contract end", value: String(registration.contractEndDate ?? "") },
        { label: "Contract months", value: String(registration.contractMonths ?? "") },
        { label: "List monthly price (VND)", value: String(registration.baseMonthlyPriceVnd ?? registration.monthlyPrice ?? "") },
        { label: "Staff discount (VND/month)", value: String(registration.staffDiscountVnd ?? 0) },
        { label: "Monthly price after discount (VND)", value: String(registration.monthlyPrice ?? "") },
        { label: "Deposit (VND)", value: String(registration.deposit ?? "") },
        { label: "Payment frequency", value: String(registration.paymentFrequency ?? "") },
        { label: "Current status", value: String(registration.currentStatus ?? "") },
        { label: "School/workplace", value: String(registration.schoolOrWorkplace ?? "") },
        { label: "Referral source", value: String(registration.referralSource ?? "") },
        { label: "Referral note", value: String(registration.referralNoteLine ?? "") },
        { label: "Emergency phone", value: String(registration.emergencyPhone ?? "") },
        { label: "Additional terms", value: String(registration.additionalTerms ?? "") },
        { label: "Contract cleaning opt-out", value: registration.contractCleaningOptOut ? "Yes" : "No" },
        { label: "Cleaning opt-out fee (VND)", value: String(registration.cleaningOptOutFeeVnd ?? "") },
        { label: "Has motorbike", value: registration.hasMotorbike ? "Yes" : "No" },
        { label: "Motorbike plate", value: String(registration.motorbikePlate ?? "") },
        { label: "Parking fee (VND)", value: String(registration.parkingFeeVnd ?? "") },
        { label: "Parking plan", value: String(registration.parkingPlanSummary ?? "") },
        { label: "ID scan URL", value: String(registration.idScanUrl ?? "") },
        { label: "Contract code", value: String(registration.contractCode ?? registration.maHd ?? "") },
        { label: "Client signed at", value: String(item.clientSignatureTimestamp ?? "") },
        { label: "Submitted at", value: String(item.submittedAt ?? "") }
      ]
          .filter((entry) => entry.value.trim().length > 0 || entry.label === "Contract cleaning opt-out" || entry.label === "Has motorbike");
  return {
    id: item.id,
    type: item.type,
    status: item.status,
    submittedAt: item.submittedAt,
    reviewedAt: item.reviewedAt,
    reviewedBy: item.reviewedBy,
    rejectionReason: item.rejectionReason,
    clientSignatureTimestamp: item.clientSignatureTimestamp,
    fullName: isTransfer
      ? String(transfer.residentName ?? "").trim()
      : isExtension
        ? String(extension.residentName ?? "").trim() || String(registration.fullName ?? "")
        : String(registration.fullName ?? ""),
    email: String(registration.email ?? extension.email ?? transfer.email ?? ""),
    branchId: isTransfer
      ? String(transfer.newBranchId ?? "")
      : isExtension
        ? String(extension.branchId ?? "")
        : String(registration.branchId ?? ""),
    bedNumber: isTransfer
      ? (transfer.newBedNumber ?? null)
      : isExtension
        ? (extension.bedNumber ?? null)
        : (registration.bedNumber ?? null),
    contractMonths: isTransfer
      ? null
      : isExtension
        ? (extension.extensionMonths ?? null)
        : (registration.contractMonths ?? null),
    contractStartDate: isTransfer
      ? ""
      : isExtension
        ? String(extension.newContractStartDate ?? "")
        : String(registration.contractStartDate ?? ""),
    contractEndDate: isTransfer
      ? String(transfer.contractEndDate ?? "")
      : isExtension
        ? String(extension.newContractEndDate ?? "")
        : String(registration.contractEndDate ?? ""),
    previousContractEndDate: isExtension ? String(extension.previousContractEndDate ?? "") : "",
    contractCode: isTransfer
      ? String(transfer.contractCode ?? "")
      : isExtension
        ? String(extension.contractCode ?? "")
        : String(registration.contractCode ?? registration.maHd ?? ""),
    registrationPricing: item.type === "registration"
      ? {
          baseMonthlyPriceVnd: Number(registration.baseMonthlyPriceVnd ?? registration.monthlyPrice ?? 0),
          discountVnd: Number(registration.staffDiscountVnd ?? 0),
          monthlyPriceVnd: Number(registration.monthlyPrice ?? 0)
        }
      : undefined,
    details
  };
}

type PublicContractApprovalSummary = ReturnType<typeof publicApprovalSummary> & {
  negotiation?: ReturnType<typeof publicExtensionNegotiationSummary>;
  extensionTerms?: {
    baseline: ContractExtensionTermsSnapshot;
    proposed: ContractExtensionTermsSnapshot;
  };
  details?: Array<{ label: string; value: string; baselineValue?: string; changed?: boolean }>;
};

function pickFirstFilledString(values: unknown[]): string {
  for (const value of values) {
    const text = String(value ?? "").trim();
    if (text) return text;
  }
  return "";
}

function buildExtensionApprovalDetails(
  item: PendingContractApproval,
  summary: PublicContractApprovalSummary,
  row?: Record<string, string> | null
): Array<{ label: string; value: string; baselineValue?: string; changed?: boolean }> {
  const { baseline, proposed } = getExtensionBaselineAndProposed(item);
  const rowTerms = row ? extractContractExtensionTermsFromRow(row) : null;
  const effectiveBaseline = mergeExtensionTermsSnapshot(rowTerms ?? {}, baseline);
  const effectiveProposed = mergeExtensionTermsSnapshot(effectiveBaseline, proposed);
  const changedKeys = new Set(listChangedExtensionTermFields(effectiveBaseline, effectiveProposed));

  const detailForField = (key: keyof ContractExtensionTermsSnapshot) => {
    const label = formatExtensionTermFieldLabel(key);
    const value = formatExtensionTermFieldValue(key, effectiveProposed[key]);
    const baselineValue = formatExtensionTermFieldValue(key, effectiveBaseline[key]);
    return {
      label,
      value,
      baselineValue: changedKeys.has(key) ? baselineValue : undefined,
      changed: changedKeys.has(key)
    };
  };

  return [
    { label: "Resident", value: summary.fullName },
    { label: "Email", value: summary.email },
    detailForField("branchId"),
    detailForField("bedNumber"),
    { label: "Months", value: summary.contractMonths == null ? "" : String(summary.contractMonths) },
    detailForField("monthlyRentVnd"),
    detailForField("parkingFeeVnd"),
    detailForField("totalMonthlyVnd"),
    detailForField("depositVnd"),
    detailForField("paymentPlan"),
    detailForField("extraTerms"),
    { label: "Code", value: summary.contractCode },
    { label: "Signed", value: String(item.clientSignatureTimestamp ?? "") },
    { label: "Submitted", value: String(item.submittedAt ?? "") }
  ].filter((entry) => entry.value.trim().length > 0 || ("changed" in entry && entry.changed));
}

function publicExtensionNegotiationSummary(item: PendingContractApproval) {
  const negotiation = item.extension?.negotiation;
  return {
    residentAgreedAt: negotiation?.residentAgreedAt ?? "",
    staffAgreedAt: negotiation?.staffAgreedAt ?? "",
    staffAgreedBy: negotiation?.staffAgreedBy ?? "",
    lastEditedBy: negotiation?.lastEditedBy ?? "",
    lastEditedAt: negotiation?.lastEditedAt ?? "",
    bothAgreed: extensionNegotiationBothAgreed(negotiation),
    changedFields: listChangedExtensionTermFields(
      ...(() => {
        const { baseline, proposed } = getExtensionBaselineAndProposed(item);
        return [baseline, proposed] as const;
      })()
    ).map((key) => formatExtensionTermFieldLabel(key))
  };
}

async function enrichPublicApprovalSummary(item: PendingContractApproval): Promise<PublicContractApprovalSummary> {
  const base = publicApprovalSummary(item);
  if (item.type === "transfer") {
    return base;
  }
  if (item.type !== "extension") {
    return base;
  }
  const email = String(item.extension!.email ?? "")
    .trim()
    .toLowerCase();
  if (!email) return base;

  const row = await getLatestClientRowForContractApprovalEnrichment(email);
  if (!row) {
    const { baseline, proposed } = getExtensionBaselineAndProposed(item);
    const effectiveProposed = mergeExtensionTermsSnapshot(baseline, proposed);
    return {
      ...base,
      branchId: effectiveProposed.branchId?.trim() ? effectiveProposed.branchId : base.branchId,
      bedNumber: effectiveProposed.bedNumber ?? base.bedNumber,
      details: buildExtensionApprovalDetails(item, base, null),
      negotiation: publicExtensionNegotiationSummary(item),
      extensionTerms: {
        baseline,
        proposed: effectiveProposed
      }
    };
  }

  const branchId = normalizeClientBranch(getClientBranchValue(row));
  const bedParsed = Number.parseInt(String(row[CLIENT_BED_COLUMN] ?? "").replace(/[^0-9]/g, ""), 10);
  const bedNumber = Number.isFinite(bedParsed) ? bedParsed : null;
  const oldEnd = String(row[CLIENT_CONTRACT_END_COLUMN] ?? "").trim();
  const residentName = String(row[CLIENT_NAME_COLUMN] ?? "").trim();
  const contractCode = String(row[CONTRACT_CODE_COLUMN] ?? "").trim();

  let newContractStartDate = String(item.extension!.newContractStartDate ?? "").trim();
  let newContractEndDate = String(item.extension!.newContractEndDate ?? "").trim();
  let extensionMonths = item.extension!.extensionMonths ?? null;

  try {
    if (!newContractStartDate || !newContractEndDate || extensionMonths == null) {
      const resolved = resolveContractExtensionSubmission(oldEnd, {
        extensionMonths: item.extension!.extensionMonths ?? undefined,
        newContractEndDate: item.extension!.newContractEndDate ?? undefined
      });
      newContractStartDate = newContractStartDate || resolved.newContractStartDate;
      newContractEndDate = newContractEndDate || resolved.newContractEndDate;
      extensionMonths = extensionMonths ?? resolved.extensionMonths;
    }
  } catch {
    // Keep whatever snapshot / partial recompute we already have.
  }

  const baseBedParsed =
    typeof base.bedNumber === "number" && Number.isFinite(base.bedNumber)
      ? base.bedNumber
      : typeof base.bedNumber === "string" && String(base.bedNumber).trim().length > 0
        ? Number.parseInt(String(base.bedNumber).replace(/[^0-9]/g, ""), 10)
        : NaN;
  const mergedBed =
    Number.isFinite(baseBedParsed) && !Number.isNaN(baseBedParsed) ? baseBedParsed : bedNumber;

  const { baseline, proposed } = getExtensionBaselineAndProposed(item);
  const rowTerms = extractContractExtensionTermsFromRow(row);
  const effectiveBaseline = mergeExtensionTermsSnapshot(rowTerms, baseline);
  const effectiveProposed = mergeExtensionTermsSnapshot(effectiveBaseline, proposed);

  const merged = {
    ...base,
    fullName: base.fullName.trim() ? base.fullName : residentName,
    branchId: effectiveProposed.branchId?.trim() ? effectiveProposed.branchId : base.branchId.trim() ? base.branchId : branchId,
    bedNumber: effectiveProposed.bedNumber ?? mergedBed,
    contractMonths: base.contractMonths != null ? base.contractMonths : extensionMonths,
    contractStartDate: base.contractStartDate.trim() ? base.contractStartDate : newContractStartDate,
    contractEndDate: base.contractEndDate.trim() ? base.contractEndDate : newContractEndDate,
    previousContractEndDate: base.previousContractEndDate.trim() ? base.previousContractEndDate : oldEnd,
    contractCode: base.contractCode.trim() ? base.contractCode : contractCode
  };

  return {
    ...merged,
    details: buildExtensionApprovalDetails(item, merged, row),
    negotiation: publicExtensionNegotiationSummary(item),
    extensionTerms: {
      baseline: effectiveBaseline,
      proposed: effectiveProposed
    }
  };
}
const SENSITIVE_CLIENT_FIELD_PATTERNS = [
  "ngaysinh",
  "birthday",
  "birthdate",
  "cccd",
  "cmnd",
  "cancuoc",
  "passport",
  "hochieu",
  "idnumber",
  "socccd",
  "socmnd"
];
// AntiGravity: Support dynamic origins via environment variable
const allowedOriginPatterns = [
  /^http:\/\/localhost:\d+$/i,
  /^http:\/\/127\.0\.0\.1:\d+$/i,
  /^https:\/\/app\.cozorohome\.com$/i,
  /^https:\/\/api\.cozorohome\.com$/i,
  /^https:\/\/cozorohome\.com$/i,
  /^https:\/\/www\.cozorohome\.com$/i,
  /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/i,
  /^https:\/\/[a-z0-9-]+\.ngrok-free\.app$/i,
  /^https:\/\/[a-z0-9-]+\.ngrok\.app$/i,
  /^https:\/\/[a-z0-9-]+\.loca\.lt$/i
];

const portalOrigins = process.env.PORTAL_ORIGINS?.split(",").map(o => o.trim()).filter(Boolean) || [];
for (const origin of portalOrigins) {
  allowedOriginPatterns.push(new RegExp(`^${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'));
}

function isAllowedOrigin(origin: string) {
  return allowedOriginPatterns.some((pattern) => pattern.test(origin));
}

function isLoopbackAddress(value: string | null | undefined) {
  const normalized = String(value ?? "").trim().replace(/^::ffff:/, "");
  return normalized === "127.0.0.1" || normalized === "::1";
}

function normalizeEmail(value: string) {
  return String(value || "").trim().toLowerCase();
}

function normalizeIp(value: string | null | undefined) {
  return String(value ?? "").trim().split(",")[0]?.trim() || "unknown";
}

function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function hourKey(date = new Date()) {
  return date.toISOString().slice(0, 13);
}

async function readGuestAuthRateFile() {
  try {
    const raw = await readFile(GUEST_AUTH_RATE_PATH, "utf8");
    const parsed = JSON.parse(raw) as {
      email?: Record<string, { lastSentAt?: string; hourly?: Record<string, number>; daily?: Record<string, number> }>;
      ip?: Record<string, { hourly?: Record<string, number> }>;
    };
    return {
      email: parsed.email ?? {},
      ip: parsed.ip ?? {}
    };
  } catch {
    return { email: {}, ip: {} };
  }
}

async function writeGuestAuthRateFile(file: { email: Record<string, any>; ip: Record<string, any> }) {
  await writeFile(GUEST_AUTH_RATE_PATH, JSON.stringify(file, null, 2), "utf8");
}

function getGuestAuthRateLimitError(message: string) {
  const error = new Error(message);
  (error as Error & { statusCode?: number }).statusCode = 429;
  return error;
}

function stableStringify(value: unknown): string {
  if (value == null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map((entry) => stableStringify(entry)).join(",")}]`;
  }

  const entries = Object.entries(value as Record<string, unknown>).sort(([left], [right]) =>
    left.localeCompare(right)
  );
  return `{${entries.map(([key, entryValue]) => `${JSON.stringify(key)}:${stableStringify(entryValue)}`).join(",")}}`;
}

function createWriteGuardKey(route: string, payload: unknown) {
  const digest = createHash("sha1").update(stableStringify(payload)).digest("hex");
  return `${route}:${digest}`;
}

async function runWithWriteGuard<T>(input: {
  key: string;
  action: () => Promise<T>;
  duplicateMessage?: string;
  cooldownMs?: number;
}) {
  const now = Date.now();
  const existingExpiry = writeGuardRecentKeys.get(input.key) ?? 0;
  if (existingExpiry > now || writeGuardInFlightKeys.has(input.key)) {
    throw getGuestAuthRateLimitError(
      input.duplicateMessage ?? "Please wait a moment before repeating the same write request."
    );
  }

  writeGuardRecentKeys.forEach((expiresAt, key) => {
    if (expiresAt <= now) {
      writeGuardRecentKeys.delete(key);
    }
  });

  writeGuardInFlightKeys.add(input.key);
  try {
    const result = await input.action();
    writeGuardRecentKeys.set(input.key, Date.now() + (input.cooldownMs ?? WRITE_GUARD_DEFAULT_WINDOW_MS));
    return result;
  } finally {
    writeGuardInFlightKeys.delete(input.key);
  }
}

async function assertGuestAuthRateLimit(email: string, ip: string) {
  const normalizedEmail = normalizeEmail(email);
  const normalizedIp = normalizeIp(ip);
  if (!normalizedEmail) {
    throw new Error("A valid email is required.");
  }

  const now = new Date();
  const nowMs = now.getTime();
  const hour = hourKey(now);
  const day = dayKey(now);
  const store = await readGuestAuthRateFile();
  const emailEntry = store.email[normalizedEmail] ?? { hourly: {}, daily: {} };
  const ipEntry = store.ip[normalizedIp] ?? { hourly: {} };

  const lastSentAt = emailEntry.lastSentAt ? new Date(emailEntry.lastSentAt).getTime() : 0;
  if (lastSentAt && nowMs - lastSentAt < GUEST_AUTH_MIN_INTERVAL_MS) {
    throw getGuestAuthRateLimitError("Please wait 1 minute before requesting another code.");
  }

  const hourly = emailEntry.hourly ?? {};
  const daily = emailEntry.daily ?? {};
  hourly[hour] = Number(hourly[hour] || 0);
  daily[day] = Number(daily[day] || 0);
  const ipHourly = ipEntry.hourly ?? {};
  ipHourly[hour] = Number(ipHourly[hour] || 0);

  if (hourly[hour] >= GUEST_AUTH_MAX_PER_EMAIL_PER_HOUR) {
    throw getGuestAuthRateLimitError("Too many verification codes requested for this email. Please try again later.");
  }

  if (daily[day] >= GUEST_AUTH_MAX_PER_EMAIL_PER_DAY) {
    throw getGuestAuthRateLimitError("This email has reached the daily verification limit. Please try again tomorrow.");
  }

  if (ipHourly[hour] >= GUEST_AUTH_MAX_PER_IP_PER_HOUR) {
    throw getGuestAuthRateLimitError("Too many verification requests from this network. Please try again later.");
  }

  emailEntry.lastSentAt = new Date(nowMs).toISOString();
  emailEntry.hourly = hourly;
  emailEntry.daily = daily;
  ipEntry.hourly = ipHourly;

  hourly[hour] += 1;
  daily[day] += 1;
  ipHourly[hour] += 1;

  store.email[normalizedEmail] = emailEntry;
  store.ip[normalizedIp] = ipEntry;
  await writeGuestAuthRateFile(store);
}

function isAuthorizedInternalRequest(request: express.Request) {
  const configuredKey = process.env.INTERNAL_API_KEY?.trim();
  const providedKey = request.get("x-internal-api-key")?.trim();

  if (configuredKey) {
    return providedKey === configuredKey;
  }

  const forwardedFor = String(request.headers["x-forwarded-for"] ?? "")
    .split(",")[0]
    ?.trim();

  return [request.ip, request.socket.remoteAddress, forwardedFor].some((value) => isLoopbackAddress(value));
}

function parseCalendarDateInput(value: string) {
  return new Date(`${value}T12:00:00.000Z`);
}

async function runAutoSchedule(trigger: "startup" | "interval" | "manual") {
  if (autoScheduleRunning) {
    return { skipped: true, reason: "A previous auto-schedule run is still in progress." };
  }

  autoScheduleRunning = true;

  try {
    const config = await getCleaningAutoSchedulerConfig();
    if (!config.enabled) {
      return { skipped: true, reason: "Cleaning auto-scheduler is disabled." };
    }
    if (!config.jobs.some((job) => job.enabled && job.fillUnassignedDates)) {
      return { skipped: true, reason: "Auto-allocation for unassigned dates is disabled for all jobs." };
    }

    const result = await autoScheduleCleaningTasksByJob(config.jobs);
    console.log(
      `[cleaning-auto-schedule] trigger=${trigger} created=${result.created} skipped=${result.skipped}`
    );
    return { ...result };
  } finally {
    autoScheduleRunning = false;
  }
}

async function runOverdueCleaningSweep(
  trigger: "startup" | "interval" | "manual",
  options?: { createMissedFines?: boolean }
) {
  if (overdueCleaningSweepRunning) {
    return {
      skipped: true,
      reason: "A previous overdue cleaning sweep is still running."
    };
  }

  overdueCleaningSweepRunning = true;

  try {
    const schedulerConfig = await getCleaningAutoSchedulerConfig();
    const batchId = `overdue-${trigger}-${Date.now().toString(36)}`;
    // Manual review/refresh never creates missed fines unless explicitly requested.
    // Timed/startup sweeps honor autoMissedCleaningFines and never silently bypass it.
    const runMissedTaskSweep =
      trigger === "manual"
        ? options?.createMissedFines === true
        : schedulerConfig.autoMissedCleaningFines !== false;

    const missedResult = runMissedTaskSweep
      ? await sweepOverdueCleaningTasks(new Date(), {
          createFines: true,
          lookbackDays: schedulerConfig.missedFineLookbackDays,
          batchId
        })
      : await sweepOverdueCleaningTasks(new Date(), {
          createFines: false,
          lookbackDays: schedulerConfig.missedFineLookbackDays,
          batchId
        });

    if (!runMissedTaskSweep) {
      console.log(
        `[cleaning-overdue-sweep] trigger=${trigger} missed-task fine creation skipped` +
          (trigger === "manual"
            ? " (manual review/refresh; pass createMissedFines=true to create tickets)"
            : " (autoMissedCleaningFines disabled in settings)")
      );
    }

    console.log(
      `[cleaning-overdue-sweep] trigger=${trigger} batchId=${batchId} scanned=${missedResult.scanned}` +
        ` created=${missedResult.created ?? 0} alreadyExists=${missedResult.alreadyExists ?? 0}` +
        ` skippedOld=${missedResult.skippedOld ?? 0} reviewRequired=${missedResult.reviewRequired ?? 0}` +
        ` markedMissed=${missedResult.markedMissed}`
    );

    const evasionResult = await sweepMonthlyEvasionPenalties();
    if (evasionResult.charged > 0 || (evasionResult.alreadyExists ?? 0) > 0) {
      console.log(
        `[cleaning-evasion-sweep] trigger=${trigger} scanned=${evasionResult.scanned}` +
          ` charged=${evasionResult.charged} alreadyExists=${evasionResult.alreadyExists ?? 0}`
      );
    }

    const leftResidentResult = await sweepLeftResidentCleaningSchedules();
    if (leftResidentResult.removedTasks > 0) {
      console.log(
        `[cleaning-left-resident-sweep] trigger=${trigger} scannedEmails=${leftResidentResult.scannedEmails} purgedEmails=${leftResidentResult.purgedEmails} removedTasks=${leftResidentResult.removedTasks}`
      );
    }

    return {
      ...missedResult,
      skipped: false as const,
      missedTaskSweepSkipped: !runMissedTaskSweep,
      createMissedFines: runMissedTaskSweep,
      batchId,
      evasion: evasionResult,
      leftResidents: leftResidentResult
    };
  } finally {
    overdueCleaningSweepRunning = false;
  }
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin not allowed by CORS: ${origin}`));
    }
  })
);
app.use((request, response, next) => {
  response.setHeader("Content-Language", "en, vi");
  response.charset = "utf-8";

  const originalJson = response.json.bind(response);
  response.json = (body: unknown) => {
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    return originalJson(body);
  };

  const originalSend = response.send.bind(response);
  response.send = (body: unknown) => {
    if (typeof body === "string" && !response.getHeader("Content-Type")) {
      response.setHeader("Content-Type", "text/html; charset=utf-8");
    }
    return originalSend(body);
  };

  next();
});
app.use(express.json({ limit: "50mb" }));

const bookingInputSchema = z
  .object({
    userId: z.string().min(1),
    resourceId: z.string().min(1),
    startAt: z.string().datetime(),
    endAt: z.string().datetime()
  })
  .refine((value) => new Date(value.endAt) > new Date(value.startAt), {
    message: "endAt must be after startAt",
    path: ["endAt"]
  });
const laundryMachineQuerySchema = z.object({
  email: z.string().email()
});
const laundryAvailabilityQuerySchema = z.object({
  email: z.string().email(),
  machineId: z.string().min(1)
});
const laundryBookingInputSchema = z.object({
  email: z.string().email(),
  machineId: z.string().min(1),
  start: z.string().datetime(),
  paymentMethod: z.enum(["FREE_LAUNDRY", "COINS", "CASH"]).optional(),
  couponCode: z.string().trim().min(1).optional()
});

const clientLookupSchema = z.object({
  email: z.string().email()
});
const portalPasswordLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().trim().min(1)
});
const portalPasswordChangeSchema = z.object({
  email: z.string().email(),
  currentPassword: z.string().trim().min(1),
  newPassword: z.string().trim().min(4)
});
const portalPasswordAdminSetSchema = z.object({
  actorEmail: z.string().email(),
  targetEmail: z.string().email(),
  newPassword: z.string().trim().min(4)
});
const portalPasswordResetRequestSchema = z.object({
  email: z.string().email()
});
const portalPasswordResetConfirmSchema = z.object({
  email: z.string().email(),
  code: z.string().trim().regex(/^\d{6}$/),
  newPassword: z.string().trim().min(8)
});
const accountLockOverrideSchema = z.object({
  actorEmail: z.string().email(),
  targetEmail: z.string().email(),
  unlocked: z.boolean().optional(),
  forceLocked: z.boolean().optional(),
  note: z.string().trim().optional()
});
const accountLockOverrideBatchSchema = z
  .object({
    actorEmail: z.string().email(),
    targetEmails: z.array(z.string().email()).min(1).max(500),
    forceLocked: z.boolean(),
    note: z.string().trim().optional()
  })
  .superRefine((data, ctx) => {
    const normalized = data.targetEmails.map((email) => email.trim().toLowerCase());
    if (new Set(normalized).size !== normalized.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Duplicate target emails are not allowed." });
    }
  });
const googlePortalLoginSchema = z.object({
  credential: z.string().min(1)
});
const staffAccessMutationSchema = z.object({
  actorEmail: z.string().email(),
  targetEmail: z.string().email(),
  role: z.enum(["manager", "owner"]),
  name: z.string().trim().optional(),
  password: z.string().trim().min(4).optional()
});
const staffAccessRemovalSchema = z.object({
  actorEmail: z.string().email(),
  targetEmail: z.string().email()
});
const acCommandSchema = z.object({
  email: z.string().email(),
  action: z.enum(["ON", "OFF"])
});
const acComfortVoteSchema = z.object({
  email: z.string().email(),
  vote: z.enum(["HOT", "COLD"])
});
const acComfortDismissSchema = z.object({
  actorEmail: z.string().email(),
  alertId: z.string().min(1)
});
const airFryerStartSchema = z.object({
  email: z.string().email(),
  inspection: z.string().min(1)
});
const cookerPhotoSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(1),
  dataBase64: z.string().trim().min(1)
});
const cookerOnSchema = z.object({
  email: z.string().email(),
  machineId: z.string().trim().min(1),
  cookerPhoto: cookerPhotoSchema,
  kitchenPhoto: cookerPhotoSchema.optional(),
  confirmUnused: z.boolean().optional()
});
const cookerOffSchema = z.object({
  email: z.string().email(),
  machineId: z.string().trim().min(1),
  cleanedPhoto: cookerPhotoSchema
});
const cookerReserveSchema = z.object({
  email: z.string().email(),
  machineId: z.string().trim().min(1),
  startAt: z.string().trim().min(1)
});
const cookerReservationCancelSchema = z.object({
  email: z.string().email(),
  reservationId: z.string().trim().min(1)
});
const managerCookerCommandSchema = z.object({
  actorEmail: z.string().email().optional(),
  machineId: z.string().trim().min(1),
  action: z.enum(["ON", "OFF"])
});
const cookerStaffInspectionTicketSchema = z.object({
  actorEmail: z.string().email(),
  sessionId: z.string().trim().min(1),
  action: z.enum(["reminder", "fine"]),
  amount: z.coerce.number().int().positive().optional(),
  note: z.string().trim().max(500).optional()
});
const laundryTriggerSchema = z.object({
  email: z.string().email().optional(),
  machineId: z.string().min(1).optional(),
  calendarId: z.string().min(1).optional()
}).transform((value) => ({
  email: value.email,
  machineId: value.machineId ?? value.calendarId ?? ""
}));
const privilegedAcCommandSchema = z.object({
  roomId: z.string().min(1),
  action: z.enum(["ON", "OFF"])
});
const fineCoinPaymentSchema = z.object({
  email: z.string().trim().email(),
  timestamp: z.string().trim().min(1),
  content: z.string().min(1)
});
const fineDisputeSchema = z.object({
  email: z.string().email(),
  timestamp: z.string().min(1),
  content: z.string().min(1),
  disputeText: z.string().trim().min(1)
});
const managerCoinAdjustmentSchema = z.object({
  maHd: z.string().min(1),
  delta: z.coerce.number().int(),
  reason: z.string().trim().min(1),
  operator: z.string().trim().min(1)
});
const cleaningRewardSettingsPutSchema = z.object({
  actorEmail: z.string().email(),
  baseRewards: z
    .object({
      KITCHEN_D2: z.coerce.number().int().min(0).max(500000).optional(),
      KITCHEN_D7: z.coerce.number().int().min(0).max(500000).optional(),
      TRASH_D7: z.coerce.number().int().min(0).max(500000).optional()
    })
    .optional(),
  selfAssignBonusMultiplier: z.coerce.number().min(1).max(5).optional(),
  selfAssignWeekendMultiplier: z.coerce.number().min(1).max(5).optional(),
  selfAssignHolidayMultiplier: z.coerce.number().min(1).max(5).optional()
});
const fridgeDrainSchedulePutSchema = z.object({
  actorEmail: z.string().email(),
  branchId: z.enum(["D2", "D7"]),
  cleaningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** HH:mm in Asia/Ho_Chi_Minh — day before cleaning (power off). Default 17:00. */
  offTime: z.string().trim().max(8).optional(),
  /** HH:mm in Asia/Ho_Chi_Minh — cleaning day (power on). Default 17:00. */
  onTime: z.string().trim().max(8).optional()
});
const managerBulkCoinAdjustSchema = z
  .object({
    actorEmail: z.string().email(),
    reason: z.string().trim().min(1).max(500),
    items: z
      .array(
        z.object({
          maHd: z.string().min(1),
          delta: z.coerce.number().int().refine((n) => n !== 0, "delta must not be 0")
        })
      )
      .min(1)
      .max(150)
  })
  .superRefine((data, ctx) => {
    const set = new Set(data.items.map((i) => i.maHd));
    if (set.size !== data.items.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Each contract (Mã HD) must appear only once in the batch."
      });
    }
  });
const managerBulkPushSchema = z
  .object({
    actorEmail: z.string().email(),
    title: z.string().trim().min(1).max(120),
    body: z.string().trim().min(1).max(2000),
    emails: z.array(z.string().email()).min(1).max(400)
  })
  .superRefine((data, ctx) => {
    const lower = data.emails.map((e) => e.trim().toLowerCase());
    if (new Set(lower).size !== lower.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Duplicate emails are not allowed." });
    }
  });
const managerPaymentReceiptCreateSchema = z.object({
  actorEmail: z.string().email(),
  maHd: z.string().min(1),
  amount: z.coerce.number().int().positive(),
  purpose: z.string().trim().min(1),
  details: z.string().trim().optional(),
  payer: z.string().trim().optional(),
  receiver: z.string().trim().optional(),
  branch: z.string().trim().optional(),
  recipientEmail: z.string().trim().optional(),
  memberTier: z.string().trim().optional(),
  currentCoins: z.string().trim().optional(),
  discountAmount: z.coerce.number().int().nonnegative().optional(),
  discountCondition: z.string().trim().optional(),
  nextPaymentDate: z.string().trim().optional(),
  planKind: z.enum(["monthly", "3month", "6month"]).optional()
});
const managerManualPaymentReceiptCreateSchema = z.object({
  actorEmail: z.string().email(),
  amount: z.coerce.number().int().positive(),
  purpose: z.string().trim().min(1),
  fullName: z.string().trim().min(1).max(200),
  recipientEmail: z.string().email(),
  branch: z.enum(["D2", "D7"]),
  payer: z.string().trim().optional(),
  receiver: z.string().trim().optional(),
  details: z.string().trim().optional(),
  memberTier: z.string().trim().optional(),
  currentCoins: z.string().trim().optional(),
  discountAmount: z.coerce.number().int().nonnegative().optional(),
  discountCondition: z.string().trim().optional(),
  contractCode: z.string().trim().max(120).optional(),
  bed: z.string().trim().max(20).optional(),
  nextPaymentDate: z.string().trim().optional(),
  planKind: z.enum(["monthly", "3month", "6month"]).optional()
});
const managerBranchBroadcastSchema = z.object({
  actorEmail: z.string().email(),
  branch: z.enum(["D2", "D7"]),
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(2000)
});
const residentBroadcastReadSchema = z.object({
  email: z.string().email()
});
const managerPaymentReminderSendSchema = z
  .object({
    actorEmail: z.string().email(),
    mode: z.enum(["single", "batch_unpaid", "batch_selected"]),
    email: z.string().email().optional(),
    emails: z.array(z.string().email()).optional(),
    /** When set (e.g. Branch Tools), batch modes only include active residents in this branch who are unpaid in app DB — same rules as the manager unpaid list. */
    branch: z.enum(["D2", "D7"]).optional(),
    title: z.string().trim().min(1).max(120).optional(),
    body: z.string().trim().min(1).max(4000),
    sendPopup: z.boolean().optional(),
    sendInAppMessage: z.boolean().optional(),
    sendEmail: z.boolean().optional(),
    includeEnglishCopy: z.boolean().optional()
  })
  .superRefine((data, ctx) => {
    if (data.mode === "single" && !data.email) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "email is required for single mode." });
    }
    if (data.mode === "batch_selected" && (!data.emails || data.emails.length === 0)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "emails is required for batch_selected mode." });
    }
    if (!data.sendPopup && !data.sendInAppMessage && !data.sendEmail) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Select at least one channel." });
    }
  });
const residentPaymentRequirementReadSchema = z.object({
  email: z.string().email()
});
const managerRentBreakdownOverrideGetSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  month: z.string().regex(/^\d{4}-\d{2}$/)
});
const managerRentBreakdownOverrideUpsertSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  clear: z.boolean().optional(),
  overrides: z.record(z.string(), z.unknown()).optional()
});
const cozoroMemberUpgradeSchema = z.object({
  email: z.string().email(),
  targetMember: z.string().trim().min(1)
});
const managerFineCreateSchema = z.object({
  maHd: z.string().min(1),
  amount: z.coerce.number().int().positive(),
  content: z.string().trim().min(1),
  description: z.string().trim().optional(),
  location: z.string().trim().optional(),
  dueDate: z.string().optional(),
  /** When the violation occurred (ISO or datetime-local); stored in fine sheet timestamp column */
  eventAt: z.string().optional(),
  image: z.string().trim().optional(),
  attachments: z.array(
    z.object({
      url: z.string().trim().min(1),
      fileName: z.string().trim().min(1),
      mimeType: z.string().trim().min(1),
      downloadUrl: z.string().trim().optional()
    })
  ).optional(),
  operator: z.string().trim().min(1)
});
const fineImageUploadSchema = z
  .object({
    actorEmail: z.string().email(),
    maHd: z.string().min(1),
    clientName: z.string().trim().optional(),
    fileName: z.string().trim().min(1),
    mimeType: z.string().trim().min(1),
    dataBase64: z.string().trim().min(1)
  })
  .refine(
    (data) => {
      const mt = data.mimeType.toLowerCase().split(";")[0]!.trim();
      return mt.startsWith("image/") || mt.startsWith("video/");
    },
    { message: "Only image or video files are allowed for fine evidence." }
  );
const managerFineResolveSchema = z.object({
  email: z.string().email(),
  timestamp: z.string().min(1),
  content: z.string().min(1),
  decision: z.enum(["KEEP_FINE", "CANCEL_FINE"]),
  note: z.string().trim().optional(),
  operator: z.string().trim().min(1)
});
const staffClientQuerySchema = z.object({
  actorEmail: z.string().email(),
  maHd: z.string().min(1)
});
const staffClientChatQuerySchema = z.object({
  actorEmail: z.string().email(),
  residentEmail: z.string().email()
});
const staffClientUpdateSchema = z.object({
  actorEmail: z.string().email(),
  maHd: z.string().min(1),
  values: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]))
});
const staffSupportDirectMessageSchema = z.object({
  operatorEmail: z.string().email(),
  residentEmail: z.string().email(),
  body: z.string().trim().min(1)
});
const staffCoinUpdateSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  timestamp: z.string().min(1),
  transactionCode: z.string().optional(),
  values: z.record(z.string(), z.string())
});
const staffPaymentUpdateSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  timestamp: z.string().min(1),
  amount: z.string().optional(),
  purpose: z.string().optional(),
  values: z.record(z.string(), z.string())
});
const managerAccountNextPaymentSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  nextPaymentDate: z.string().min(1),
  planKind: z.enum(["monthly", "3month", "6month"]).optional(),
  maHd: z.string().optional()
});
const staffCoinDeleteSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  timestamp: z.string().min(1),
  transactionCode: z.string().optional()
});
const staffPaymentDeleteSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  timestamp: z.string().min(1),
  amount: z.string().optional(),
  purpose: z.string().optional()
});
const staffFineDeleteSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  timestamp: z.string().min(1),
  content: z.string().min(1)
});
const staffFineUpdateSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  timestamp: z.string().min(1),
  content: z.string().min(1),
  values: z.record(z.string(), z.string())
});
const staffLaundryUpdateSchema = z.object({
  actorEmail: z.string().email(),
  calendarId: z.string().min(1),
  eventId: z.string().min(1),
  summary: z.string(),
  description: z.string(),
  location: z.string(),
  start: z.string().datetime(),
  end: z.string().datetime()
});
const laundryMachineSettingsUpdateSchema = z.object({
  actorEmail: z.string().email(),
  machineId: z.string().min(1),
  durationMinutes: z.coerce.number().int().min(10).max(24 * 60),
  cooldownMinutes: z.coerce.number().int().min(0).max(24 * 60)
});

const laundryMachineMaintenanceSchema = z.object({
  actorEmail: z.string().email(),
  machineId: z.string().min(1),
  offlineForMaintenance: z.boolean()
});

const clientUpdateSchema = z.object({
  actorEmail: z.string().email(),
  values: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]))
});
const paidGuestBookingSyncSchema = z.object({
  bookingId: z.string().trim().min(1),
  guestEmail: z.string().email(),
  guestName: z.string().trim().min(1),
  guestPhone: z.string().optional(),
  bioSex: z.string().trim().optional().default(""),
  branchId: z.enum(["D2", "D7"]),
  bedNumber: z.coerce.number().int().positive(),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pricingTotal: z.coerce.number().int().nonnegative(),
  notes: z.string().optional(),
  referralCode: z.string().trim().optional(),
  /** Set false when re-syncing an existing paid booking (e.g. date change) to avoid duplicate coin grants. */
  applyReferralCoins: z.boolean().optional().default(true),
  stripeSessionId: z.string().trim().optional(),
  stripePaymentIntentId: z.string().trim().optional(),
  stripeAmountPaid: z.coerce.number().int().nonnegative().optional(),
  stripePaymentAction: z.enum(["booking_create", "booking_adjustment"]).optional()
});

const hostelBookingNotifySchema = z.object({
  bookingId: z.string().trim().min(1),
  guestEmail: z.string().email(),
  guestName: z.string().trim().min(1),
  guestPhone: z.string().optional(),
  branchId: z.string().trim().min(1),
  roomCode: z.string().optional(),
  bedNumber: z.union([z.coerce.number().int().positive(), z.string().trim().min(1)]),
  checkIn: z.string().trim().min(1),
  checkOut: z.string().trim().min(1),
  nights: z.coerce.number().int().nonnegative().optional(),
  totalAmount: z.coerce.number().nonnegative().optional(),
  currency: z.string().optional(),
  paymentStatus: z.string().optional(),
  status: z.string().optional()
});
const referralQuoteSchema = z.object({
  code: z.string().trim().min(1),
  product: z.enum(["long_term", "hostel"]),
  contractMonths: z.coerce.number().min(0).max(48).optional(),
  nights: z.coerce.number().min(0).max(800).optional()
});
const prospectAvailabilityQuerySchema = z.object({
  branchId: z.enum(["D2", "D7"]),
  sex: z.enum(["male", "female"])
});
const publicRegistrationSchema = z.object({
  fullName: z.string().trim().min(1),
  email: z.string().email(),
  sex: z.enum(["male", "female"]),
  branchId: z.enum(["D2", "D7"]),
  bedNumber: z.coerce.number().int().positive(),
  phone: z.string().trim().min(6),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  permanentAddress: z.string().trim().optional(),
  governmentId: z.string().trim().optional(),
  idIssuedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  idIssuedPlace: z.string().trim().optional(),
  contractStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  contractMonths: z.coerce.number().int().min(1).max(36),
  contractEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  monthlyPrice: z.coerce.number().int().nonnegative(),
  deposit: z.coerce.number().int().nonnegative(),
  paymentFrequency: z.string().trim().optional(),
  currentStatus: z.string().trim().optional(),
  schoolOrWorkplace: z.string().trim().optional(),
  referralSource: z.string().trim().optional(),
  emergencyPhone: z.string().trim().optional(),
  additionalTerms: z.string().trim().optional(),
  contractCleaningOptOut: z.boolean().optional().default(false),
  hasMotorbike: z.boolean().optional().default(false),
  motorbikePlate: z.string().trim().optional(),
  /** Required when hasMotorbike and more than one parking tier exists; otherwise server picks the only option. */
  parkingOptionId: z.string().trim().optional(),
  idScanUrl: z.string().trim().optional(),
  referralCode: z.string().trim().optional(),
  /** Pre-referral first payment total (rent prepay slice + full deposit); required when referralCode is set. */
  firstPaymentSubtotalBeforeReferral: z.coerce.number().int().nonnegative().optional(),
  /** Donation partnership code. Waives one month of rent on the first payment. */
  donationCouponCode: z.string().trim().max(32).optional(),
  /** Staff promo code. Does not stack with donationCouponCode. */
  promoCode: z.string().trim().max(32).optional(),
  clientSignatureDataUrl: z.string().trim().optional(),
  clientSignatureTimestamp: z.string().trim().optional()
});
const cleaningAvailabilitySchema = z.object({
  email: z.string().email(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.nativeEnum(CleaningAvailabilityType),
  note: z.string().optional(),
  releaseAssigned: z.boolean().optional(),
  confirmations: z.record(z.string(), z.string()).optional(),
  declinedTaskIds: z.array(z.string()).optional()
});
const cleaningBulkAvailabilitySchema = z.object({
  email: z.string().email(),
  dates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).min(1).max(60),
  type: z.enum(["AVAILABLE", "UNAVAILABLE", "PREFERRED"]),
  note: z.string().optional(),
  releaseAssigned: z.boolean().optional(),
  confirmations: z.record(z.string(), z.string()).optional(),
  declinedTaskIds: z.array(z.string()).optional()
});
const generateCleaningSchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime()
});
const completeCleaningSchema = z.object({
  email: z.string().email(),
  note: z.string().optional(),
  photo: z.string().optional(),
  photos: z
    .array(
      z.object({
        fileName: z.string().min(1),
        mimeType: z.string().min(1),
        dataBase64: z.string().min(1)
      })
    )
    .max(5)
    .optional()
});
const cleaningPhotoUploadSchema = z.object({
  actorEmail: z.string().email(),
  taskType: z.enum(["KITCHEN_D2", "KITCHEN_D7", "TRASH_D7"]),
  branchId: z.enum(["D2", "D7"]),
  floor: z.coerce.number().int().positive().optional(),
  caption: z.string().optional(),
  photos: z
    .array(
      z.object({
        fileName: z.string().min(1),
        mimeType: z.string().min(1),
        dataBase64: z.string().min(1)
      })
    )
    .min(1)
    .max(5)
});
const cleaningAiBenchmarkSettingsPutSchema = z.object({
  actorEmail: z.string().email(),
  evaluationWindowDays: z.coerce.number().int().min(7).max(365).optional(),
  accuracyThresholdPercent: z.coerce.number().int().min(50).max(100).optional(),
  minSampleSize: z.coerce.number().int().min(10).max(10_000).optional(),
  autoSkipManualAuditEnabled: z.boolean().optional()
});
const releaseCleaningSchema = z.object({
  email: z.string().email(),
  confirmationKey: z.string().max(2000).optional()
});
const selfAssignCleaningSchema = z.object({
  email: z.string().email(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum(["KITCHEN_D2", "KITCHEN_D7", "TRASH_D7"])
});
const auditCleaningSchema = z.object({
  reviewer: z.string().min(1),
  decision: z.nativeEnum(CleaningAuditDecision),
  note: z.string().optional(),
  qualityRating: z.coerce.number().int().min(1).max(5).optional(),
  createFine: z.boolean().optional(),
  fineAmount: z.coerce.number().int().positive().optional(),
  sendEmail: z.boolean().optional()
}).superRefine((value, ctx) => {
  if (value.qualityRating != null && value.decision !== CleaningAuditDecision.APPROVE) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "qualityRating is only allowed when decision is APPROVE",
      path: ["qualityRating"]
    });
  }
});
const adminCleaningAvailabilitySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum(["KITCHEN_D2", "KITCHEN_D7", "TRASH_D7"]),
  floor: z.coerce.number().int().positive().optional(),
  showAll: z.preprocess((v) => v === "true" || v === true, z.boolean()).optional(),
  excludeEmails: z
    .preprocess((value) => {
      if (typeof value !== "string") {
        return [];
      }

      return value
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean);
    }, z.array(z.string().email()))
    .optional()
});
const cleaningCorrectionPayloadSchema = z.object({
  reasonIds: z.array(z.string().min(1)).optional(),
  customNote: z.string().max(2000).optional().nullable(),
  newReasonLabel: z.string().trim().min(1).max(200).optional().nullable()
});
const adminAssignCleaningSchema = z.object({
  actorEmail: z.string().email(),
  email: z.string().email(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum(["KITCHEN_D2", "KITCHEN_D7", "TRASH_D7"]),
  floor: z.number().int().positive().optional(),
  force: z.boolean().optional(),
  correction: cleaningCorrectionPayloadSchema.optional().nullable()
});
const adminRemoveCleaningSchema = z.object({
  actorEmail: z.string().email().optional(),
  correction: cleaningCorrectionPayloadSchema.optional().nullable()
});
const createCorrectionReasonSchema = z.object({
  actorEmail: z.string().email(),
  labelVi: z.string().trim().min(1).max(200),
  labelEn: z.string().trim().max(200).optional().nullable()
});
const adminBulkAutoAssignSchema = z.object({
  actorEmail: z.string().email(),
  dates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).min(1),
  type: z.enum(["KITCHEN_D2", "KITCHEN_D7", "TRASH_D7"]),
  floor: z.number().int().positive().optional()
});
const cleaningAutoSchedulerConfigQuerySchema = z.object({
  actorEmail: z.string().email()
});
const cleaningAutoSchedulerConfigUpdateSchema = z.object({
  actorEmail: z.string().email(),
  enabled: z.boolean(),
  autoMissedCleaningFines: z.boolean().optional(),
  missedFineLookbackDays: z.number().int().min(1).max(90).optional(),
  jobs: z.array(
    z.object({
      key: z.string().min(1),
      enabled: z.boolean(),
      fillUnassignedDates: z.boolean(),
      horizonDays: z.number().int().min(1).max(60)
    })
  )
});

const adminCleaningReviewQueueQuerySchema = z.object({
  actorEmail: z.string().email()
});

const adminCleaningMissedFineBodySchema = z.object({
  actorEmail: z.string().email(),
  customAmount: z.number().int().positive().optional(),
  sendEmail: z.boolean().optional()
});

const adminCleaningDismissBodySchema = z.object({
  actorEmail: z.string().email()
});

const adminCleaningOverdueRunBodySchema = z.object({
  actorEmail: z.string().email(),
  /** Explicit opt-in. Manual review/refresh must not create tickets by default. */
  createMissedFines: z.boolean().optional()
});
const supportResidentQuerySchema = z.object({
  email: z.string().email()
});
const supportResidentMessageSchema = z.object({
  email: z.string().email(),
  body: z.string().trim().max(8000).default(""),
  pagePath: z.string().trim().optional(),
  attachments: z.array(z.object({
    dataUrl: z.string().max(2_800_000),
    fileName: z.string().max(191),
    width: z.number().int().positive().max(5000).optional(),
    height: z.number().int().positive().max(5000).optional()
  })).max(3).optional()
}).refine((value) => value.body.length > 0 || Boolean(value.attachments?.length));
const supportReadSchema = z.object({
  email: z.string().email()
});
const supportInboxQuerySchema = z.object({
  operatorEmail: z.string().email()
});
const supportAiDraftSchema = z.object({
  operatorEmail: z.string().email()
});
const supportOperatorMessageSchema = z.object({
  conversationId: z.string().min(1),
  operatorEmail: z.string().email(),
  body: z.string().trim().max(8000).default(""),
  attachments: z.array(z.object({
    dataUrl: z.string().max(2_800_000),
    fileName: z.string().max(191),
    width: z.number().int().positive().max(5000).optional(),
    height: z.number().int().positive().max(5000).optional()
  })).max(3).optional()
}).refine((value) => value.body.length > 0 || Boolean(value.attachments?.length));
const supportConversationStatusSchema = z.object({
  operatorEmail: z.string().email(),
  status: z.enum(["OPEN", "CLOSED"])
});
const groupMessageInputSchema = z.object({
  email: z.string().email(),
  groupId: z.string().min(1),
  body: z.string().trim().max(8000).default(""),
  isAnonymous: z.boolean().optional(),
  attachments: z.array(z.object({
    dataUrl: z.string().max(2_800_000),
    fileName: z.string().max(191),
    width: z.number().int().positive().max(5000).optional(),
    height: z.number().int().positive().max(5000).optional()
  })).max(3).optional()
}).refine((value) => value.body.length > 0 || Boolean(value.attachments?.length));
const groupReadInputSchema = z.object({
  email: z.string().email(),
  groupId: z.string().min(1)
});


function computePriceCoins(
  resourceType: ResourceType,
  startAt: Date,
  endAt: Date
) {
  const minutes = Math.max(0, (endAt.getTime() - startAt.getTime()) / (1000 * 60));

  if (resourceType === ResourceType.WASHER) {
    return Math.ceil(minutes / 60) * 10;
  }

  if (resourceType === ResourceType.DRYER) {
    return Math.ceil(minutes / 60) * 12;
  }

  return Math.ceil(minutes / 30) * 5;
}

function normalizeSheetUpdateValues(values: Record<string, string | number | boolean | null>) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value == null ? "" : String(value)])
  );
}

function normalizePortalFieldLookup(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function isSensitiveClientField(field: string) {
  const normalized = normalizePortalFieldLookup(field);
  return SENSITIVE_CLIENT_FIELD_PATTERNS.some((pattern) => normalized.includes(pattern));
}

async function getUserBalance(userId: string, tx: Prisma.TransactionClient | typeof prisma) {
  const result = await tx.coinLedger.aggregate({
    _sum: { delta: true },
    where: { userId }
  });

  return result._sum.delta ?? 0;
}

app.get("/health", (_request, response) => {
  response.json({ ok: true, service: "cozorohome-api" });
});

app.post("/portal/cache-refresh", async (_request, response) => {
  try {
    const result = await purgePortalCloudflareCache({ respectCooldown: true });
    if (!result.ok && result.skipped === "not_configured") {
      return response.json({ ok: true, skipped: "not_configured" });
    }
    if (!result.ok) {
      return response.status(502).json({ ok: false, error: result.error });
    }
    return response.json({
      ok: true,
      host: result.host,
      skipped: result.skipped ?? null
    });
  } catch (error) {
    return response.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : "Unable to refresh portal cache"
    });
  }
});

app.post("/fines/pay-by-coins", async (request, response) => {
  const parsed = fineCoinPaymentSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid fine coin payment payload" });
  }

  try {
    const result = await payFineByCoins(parsed.data);
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to pay fine by coins"
    });
  }
});

app.post("/fines/dispute", async (request, response) => {
  const parsed = fineDisputeSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid fine dispute payload" });
  }

  try {
    const result = await disputeFine(parsed.data);
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to submit fine dispute"
    });
  }
});

app.get("/integrations/google/auth-url", (_request, response) => {
  try {
    const authUrl = createAuthUrl();
    return response.json({ authUrl });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to create Google auth URL"
    });
  }
});

app.get("/integrations/google/connect", (_request, response) => {
  try {
    const authUrl = createAuthUrl();
    return response.redirect(authUrl);
  } catch (error) {
    return response.status(500).send(
      error instanceof Error ? error.message : "Unable to create Google auth URL"
    );
  }
});

app.get("/integrations/google/oauth/callback", async (request, response) => {
  const oauthError = typeof request.query.error === "string" ? request.query.error : "";
  if (oauthError) {
    const description =
      typeof request.query.error_description === "string" ? request.query.error_description : "";
    return response
      .status(400)
      .send(`Google OAuth was not completed (${oauthError}${description ? `: ${description}` : ""}).`);
  }

  const code = typeof request.query.code === "string" ? request.query.code : "";
  const grantedScope = typeof request.query.scope === "string" ? request.query.scope : undefined;

  if (!code) {
    return response.status(400).send("Missing OAuth code");
  }

  try {
    const tokens = await exchangeCodeForTokens(code, grantedScope);
    const scopeValue = typeof tokens.scope === "string" ? tokens.scope : "";
    const hasDocuments = scopeValue
      .split(/\s+/)
      .some(
        (scope) =>
          scope === "https://www.googleapis.com/auth/documents" ||
          scope === "https://www.googleapis.com/auth/drive"
      );

    try {
      await syncClientsFromSheet();
    } catch (syncError) {
      console.error("[google-oauth] Sheets sync after OAuth failed (tokens were saved)", syncError);
    }

    return response.send(
      [
        "Google connected successfully. You can close this tab.",
        hasDocuments
          ? "Google Docs access is enabled — return to Manager → Settings → Tools and click Sync now."
          : "Documents scope is still missing — try Reconnect Google again and approve all permissions."
      ].join(" ")
    );
  } catch (error) {
    console.error("[google-oauth] callback failed", error);
    const message = error instanceof Error ? error.message : "Google OAuth setup failed.";
    return response.status(500).send(`Google OAuth setup failed: ${message}`);
  }
});

app.post("/clients/sync", async (_request, response) => {
  try {
    const cache = await syncClientsFromSheet();
    return response.json(cache);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to sync clients from Google Sheets"
    });
  }
});

app.get("/clients/birthday-benefits", async (request, response) => {
  const email = String(request.query.email ?? "").trim().toLowerCase();
  if (!email) {
    return response.status(400).json({ error: "email is required" });
  }

  try {
    const client = await getActiveClientByEmail(email);
    return response.json(buildBirthdayBenefitsSummary(client));
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load birthday benefits."
    });
  }
});

app.post("/clients/contracts/extend", async (request, response) => {
  const parsed = z
    .object({
      email: z.string().email(),
      extensionMonths: z.number().int().positive().max(36).optional(),
      newContractEndDate: z.string().trim().optional(),
      clientSignatureDataUrl: z.string().trim().optional(),
      clientSignatureTimestamp: z.string().trim().optional(),
      proposedChanges: extensionTermsPatchSchema.optional()
    })
    .refine((d) => Boolean(d.newContractEndDate) || d.extensionMonths != null, {
      message: "Provide newContractEndDate or extensionMonths",
      path: ["newContractEndDate"]
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid contract extension payload" });
  }

  try {
    const active = await getActiveClientByEmail(parsed.data.email);
    if (!active) {
      return response.status(400).json({ error: "Could not find an active client record to extend." });
    }
    const oldEnd = String(active[CLIENT_CONTRACT_END_COLUMN] ?? "");
    let resolved: { newContractEndDate: string; newContractStartDate: string; extensionMonths: number };
    try {
      resolved = resolveContractExtensionSubmission(oldEnd, {
        extensionMonths: parsed.data.extensionMonths,
        newContractEndDate: parsed.data.newContractEndDate
      });
    } catch (err) {
      return response.status(400).json({
        error: err instanceof Error ? err.message : "Invalid extension dates."
      });
    }

    const baseline = extractContractExtensionTermsFromRow(active);
    const proposed = mergeExtensionTermsSnapshot(baseline, parsed.data.proposedChanges ?? null);
    try {
      await validateExtensionBedIfChanged({
        email: parsed.data.email,
        baseline,
        proposed
      });
    } catch (err) {
      return response.status(400).json({
        error: err instanceof Error ? err.message : "Invalid bed selection."
      });
    }

    const submittedAt = new Date().toISOString();

    const item = await runWithWriteGuard({
      key: createWriteGuardKey("/clients/contracts/extend", { ...parsed.data, ...resolved }),
      duplicateMessage: "This contract extension request was just submitted. Please wait a few seconds.",
      cooldownMs: 15000,
      action: async () => {
        const file = await readContractApprovals();
        if (hasPendingContractApprovalForEmail(file.approvals, parsed.data.email)) {
          const duplicate = file.approvals.find(
            (entry) =>
              entry.status === "pending" &&
              (entry.type === "extension" || entry.type === "transfer") &&
              pendingApprovalEmail(entry) === parsed.data.email.trim().toLowerCase()
          );
          if (duplicate) return duplicate;
        }
        const branchId = normalizeClientBranch(String(active[CLIENT_BRANCH_COLUMN] ?? ""));
        const bedParsed = Number.parseInt(String(active[CLIENT_BED_COLUMN] ?? "").replace(/[^0-9]/g, ""), 10);
        const birthMonthBonus = isClientBirthMonth(active, new Date(submittedAt));
        const next: PendingContractApproval = {
          id: randomUUID(),
          type: "extension",
          status: "pending",
          submittedAt,
          clientSignatureDataUrl: parsed.data.clientSignatureDataUrl,
          clientSignatureTimestamp: parsed.data.clientSignatureTimestamp,
          extension: {
            email: parsed.data.email.trim().toLowerCase(),
            extensionMonths: resolved.extensionMonths,
            newContractEndDate: resolved.newContractEndDate,
            newContractStartDate: resolved.newContractStartDate,
            previousContractEndDate: oldEnd.trim(),
            branchId: proposed.branchId ?? branchId,
            bedNumber: proposed.bedNumber ?? (Number.isFinite(bedParsed) ? bedParsed : null),
            residentName: String(active[CLIENT_NAME_COLUMN] ?? "").trim(),
            contractCode: String(active[CONTRACT_CODE_COLUMN] ?? "").trim(),
            birthMonthBonus,
            baseline,
            proposed,
            negotiation: {
              residentAgreedAt: submittedAt,
              lastEditedBy: "resident",
              lastEditedAt: submittedAt
            }
          }
        };
        file.approvals.unshift(next);
        await writeContractApprovals(file);
        return next;
      }
    });
    return response.json({ ok: true, approvalId: item.id, pendingApproval: true });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 500).json({
      error: error instanceof Error ? error.message : "Unable to extend contract."
    });
  }
});

app.get("/clients/contracts/extend/pending", async (request, response) => {
  const email = String(request.query.email ?? "").trim().toLowerCase();
  if (!email) {
    return response.status(400).json({ error: "email is required" });
  }

  try {
    const file = await readContractApprovals();
    const item = file.approvals.find(
      (entry) =>
        entry.status === "pending" &&
        entry.type === "extension" &&
        pendingApprovalEmail(entry) === email
    );
    if (!item) {
      return response.json({ pending: null });
    }
    const summary = await enrichPublicApprovalSummary(item);
    return response.json({
      pending: {
        id: item.id,
        submittedAt: item.submittedAt,
        extensionMonths: item.extension?.extensionMonths ?? null,
        contractStartDate: summary.contractStartDate,
        contractEndDate: summary.contractEndDate,
        previousContractEndDate: summary.previousContractEndDate,
        details: summary.details,
        negotiation: summary.negotiation,
        extensionTerms: summary.extensionTerms
      }
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load pending extension."
    });
  }
});

app.post("/clients/contracts/extend/pending/:id/agree", async (request, response) => {
  const parsed = z
    .object({
      email: z.string().email()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid agreement payload" });
  }

  try {
    const file = await readContractApprovals();
    const item = file.approvals.find((entry) => entry.id === request.params.id);
    if (!item || item.type !== "extension" || item.status !== "pending") {
      return response.status(404).json({ error: "Pending extension not found." });
    }
    if (pendingApprovalEmail(item) !== parsed.data.email.trim().toLowerCase()) {
      return response.status(403).json({ error: "This extension does not belong to your account." });
    }
    const now = new Date().toISOString();
    item.extension!.negotiation = {
      ...item.extension!.negotiation,
      residentAgreedAt: now,
      lastEditedBy: item.extension!.negotiation?.lastEditedBy,
      lastEditedAt: item.extension!.negotiation?.lastEditedAt
    };
    await writeContractApprovals(file);
    return response.json({ ok: true, bothAgreed: extensionNegotiationBothAgreed(item.extension!.negotiation) });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to record agreement."
    });
  }
});

app.post("/clients/contracts/extend/pending/:id/update", async (request, response) => {
  const parsed = z
    .object({
      email: z.string().email(),
      proposedChanges: extensionTermsPatchSchema
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid extension update payload" });
  }

  try {
    const file = await readContractApprovals();
    const item = file.approvals.find((entry) => entry.id === request.params.id);
    if (!item || item.type !== "extension" || item.status !== "pending") {
      return response.status(404).json({ error: "Pending extension not found." });
    }
    if (pendingApprovalEmail(item) !== parsed.data.email.trim().toLowerCase()) {
      return response.status(403).json({ error: "This extension does not belong to your account." });
    }

    const { baseline, proposed: currentProposed } = getExtensionBaselineAndProposed(item);
    const proposed = mergeExtensionTermsSnapshot(
      mergeExtensionTermsSnapshot(baseline, currentProposed),
      parsed.data.proposedChanges
    );
    await validateExtensionBedIfChanged({
      email: parsed.data.email,
      baseline,
      proposed
    });

    const now = new Date().toISOString();
    item.extension!.proposed = proposed;
    item.extension!.branchId = proposed.branchId ?? item.extension!.branchId;
    item.extension!.bedNumber = proposed.bedNumber ?? item.extension!.bedNumber;
    item.extension!.negotiation = {
      residentAgreedAt: now,
      staffAgreedAt: undefined,
      staffAgreedBy: undefined,
      lastEditedBy: "resident",
      lastEditedAt: now
    };
    await writeContractApprovals(file);
    const summary = await enrichPublicApprovalSummary(item);
    return response.json({ ok: true, pending: summary });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to update extension terms."
    });
  }
});

app.get("/clients/contracts/transfer/availability", async (request, response) => {
  const parsed = z
    .object({
      email: z.string().email(),
      branchId: z.enum(["D2", "D7"])
    })
    .safeParse({
      email: request.query.email,
      branchId: request.query.branchId
    });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid email and branchId (D2 or D7) are required." });
  }

  try {
    const availability = await getResidentTransferBedOptions(parsed.data);
    return response.json(availability);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load transfer bed availability."
    });
  }
});

app.post("/clients/contracts/transfer", async (request, response) => {
  const parsed = z
    .object({
      email: z.string().email(),
      newBranchId: z.enum(["D2", "D7"]),
      newBedNumber: z.number().int().positive(),
      clientSignatureDataUrl: z.string().trim().optional(),
      clientSignatureTimestamp: z.string().trim().optional()
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid contract transfer payload" });
  }

  try {
    const active = await getActiveClientByEmail(parsed.data.email);
    if (!active) {
      return response.status(400).json({ error: "Could not find an active client record to transfer." });
    }

    await validateContractTransferTarget({
      email: parsed.data.email,
      branchId: parsed.data.newBranchId,
      bedNumber: parsed.data.newBedNumber
    });

    const previousBranchId = normalizeClientBranch(String(active[CLIENT_BRANCH_COLUMN] ?? ""));
    const previousBedParsed = Number.parseInt(String(active[CLIENT_BED_COLUMN] ?? "").replace(/[^0-9]/g, ""), 10);
    const contractEndDate = String(active[CLIENT_CONTRACT_END_COLUMN] ?? "").trim();
    if (!contractEndDate) {
      return response.status(400).json({ error: "Current contract end date is missing." });
    }

    const item = await runWithWriteGuard({
      key: createWriteGuardKey("/clients/contracts/transfer", parsed.data),
      duplicateMessage: "This contract transfer request was just submitted. Please wait a few seconds.",
      cooldownMs: 15000,
      action: async () => {
        const file = await readContractApprovals();
        if (hasPendingContractApprovalForEmail(file.approvals, parsed.data.email)) {
          const duplicate = file.approvals.find(
            (entry) =>
              entry.status === "pending" &&
              (entry.type === "extension" || entry.type === "transfer") &&
              pendingApprovalEmail(entry) === parsed.data.email.trim().toLowerCase()
          );
          if (duplicate) return duplicate;
        }

        const next: PendingContractApproval = {
          id: randomUUID(),
          type: "transfer",
          status: "pending",
          submittedAt: new Date().toISOString(),
          clientSignatureDataUrl: parsed.data.clientSignatureDataUrl,
          clientSignatureTimestamp: parsed.data.clientSignatureTimestamp,
          transfer: {
            email: parsed.data.email.trim().toLowerCase(),
            previousBranchId,
            previousBedNumber: Number.isFinite(previousBedParsed) ? previousBedParsed : null,
            newBranchId: parsed.data.newBranchId,
            newBedNumber: parsed.data.newBedNumber,
            contractEndDate,
            residentName: String(active[CLIENT_NAME_COLUMN] ?? "").trim(),
            contractCode: String(active[CONTRACT_CODE_COLUMN] ?? "").trim()
          }
        };
        file.approvals.unshift(next);
        await writeContractApprovals(file);
        return next;
      }
    });
    return response.json({ ok: true, approvalId: item.id, pendingApproval: true });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 500).json({
      error: error instanceof Error ? error.message : "Unable to submit contract transfer."
    });
  }
});

app.post("/internal/guest-bookings/import-paid", async (request, response) => {
  if (!isAuthorizedInternalRequest(request)) {
    return response.status(403).json({ error: "This endpoint only accepts internal requests." });
  }

  const parsed = paidGuestBookingSyncSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid paid guest booking payload." });
  }

  try {
    const stayNights = hostelStayNights(parsed.data.checkIn, parsed.data.checkOut);

    let mergedNotes = parsed.data.notes;
    let referralRewards: {
      newUserCoins: number;
      referrerCoins: number;
      referrerMaHd: string;
    } | null = null;

    const referralCodeRaw = parsed.data.referralCode?.trim();
    if (referralCodeRaw) {
      const referralResolution = await resolveReferralForHostelImport({
        guestEmail: parsed.data.guestEmail,
        referralCode: referralCodeRaw,
        nights: stayNights
      });
      if (!referralResolution.ok) {
        return response.status(400).json({ error: referralResolution.error });
      }
      const refNote = `Referral (hostel, ${stayNights}n ≈ ${referralResolution.effectiveMonths.toFixed(2)} mo eff.; scale ${referralResolution.scale.toFixed(2)} vs ${referralResolution.basisMonths} mo baseline; referrer ${referralResolution.referrer.email} ${referralResolution.referrer.maHd})`;
      mergedNotes = [mergedNotes, refNote].filter(Boolean).join(" | ");
      referralRewards = {
        newUserCoins: referralResolution.newUserCoins,
        referrerCoins: referralResolution.referrerCoins,
        referrerMaHd: referralResolution.referrer.maHd
      };
    }

    const cache = await upsertPaidGuestBookingClient({
      bookingId: parsed.data.bookingId,
      guestEmail: parsed.data.guestEmail,
      guestName: parsed.data.guestName,
      guestPhone: parsed.data.guestPhone ?? "",
      bioSex: parsed.data.bioSex,
      branchId: parsed.data.branchId,
      bedNumber: parsed.data.bedNumber,
      checkIn: parsed.data.checkIn,
      checkOut: parsed.data.checkOut,
      pricingTotal: parsed.data.pricingTotal,
      notes: mergedNotes
    });
    await purgeResidentCleaningSchedule(parsed.data.guestEmail.trim().toLowerCase(), {
      reason: "hostel-short-term-excluded"
    });

    let stripeReceipt: { created: boolean; amountVnd: number; paymentIntentId: string } | null = null;
    const stripePaymentIntentId = parsed.data.stripePaymentIntentId?.trim();
    const stripeSessionId = parsed.data.stripeSessionId?.trim();
    const stripeAmountPaid = parsed.data.stripeAmountPaid ?? parsed.data.pricingTotal;
    if ((stripePaymentIntentId || stripeSessionId) && stripeAmountPaid > 0) {
      try {
        stripeReceipt = await createHostelStripePaymentReceipt({
          bookingId: parsed.data.bookingId,
          guestEmail: parsed.data.guestEmail,
          guestName: parsed.data.guestName,
          branchId: parsed.data.branchId,
          bedNumber: parsed.data.bedNumber,
          checkIn: parsed.data.checkIn,
          checkOut: parsed.data.checkOut,
          nights: stayNights,
          amountVnd: stripeAmountPaid,
          stripeSessionId: stripeSessionId || undefined,
          stripePaymentIntentId: stripePaymentIntentId || undefined,
          paymentAction: parsed.data.stripePaymentAction
        });
      } catch (receiptError) {
        console.error("[internal/guest-bookings/import-paid] Stripe receipt creation failed", receiptError);
        if (parsed.data.stripePaymentAction !== "booking_adjustment") {
          try {
            await notifyHostelBookingPaid({
              bookingId: parsed.data.bookingId,
              guestEmail: parsed.data.guestEmail,
              guestName: parsed.data.guestName,
              guestPhone: parsed.data.guestPhone,
              branchId: parsed.data.branchId,
              bedNumber: parsed.data.bedNumber,
              checkIn: parsed.data.checkIn,
              checkOut: parsed.data.checkOut,
              nights: stayNights,
              totalAmount: stripeAmountPaid,
              currency: "VND",
              paymentStatus: "paid",
              status: "CONFIRMED"
            });
          } catch (notifyError) {
            console.error("[internal/guest-bookings/import-paid] Paid booking notify failed", notifyError);
          }
        }
        return response.json({
          ...cache,
          stripeReceiptWarning: receiptError instanceof Error ? receiptError.message : "Stripe receipt creation failed"
        });
      }
    }

    await logAction({
      actorEmail: "homecozoro@gmail.com",
      actorRole: "manager",
      action: "short_term.booking.import_paid",
      entityType: "GuestStayBooking",
      entityId: parsed.data.bookingId.trim(),
      entityLabel: parsed.data.guestEmail.trim().toLowerCase(),
      details: `branchId=${parsed.data.branchId}; bedNumber=${parsed.data.bedNumber}; pricingTotal=${parsed.data.pricingTotal}`
    });

    if (parsed.data.stripePaymentAction !== "booking_adjustment") {
      try {
        await notifyHostelBookingPaid({
          bookingId: parsed.data.bookingId,
          guestEmail: parsed.data.guestEmail,
          guestName: parsed.data.guestName,
          guestPhone: parsed.data.guestPhone,
          branchId: parsed.data.branchId,
          bedNumber: parsed.data.bedNumber,
          checkIn: parsed.data.checkIn,
          checkOut: parsed.data.checkOut,
          nights: stayNights,
          totalAmount: stripeAmountPaid,
          currency: "VND",
          paymentStatus: "paid",
          status: "CONFIRMED"
        });
      } catch (notifyError) {
        console.error("[internal/guest-bookings/import-paid] Paid booking notify failed", notifyError);
      }
    }

    if (
      parsed.data.applyReferralCoins !== false &&
      referralRewards &&
      (referralRewards.newUserCoins > 0 || referralRewards.referrerCoins > 0)
    ) {
      try {
        const newUserMaHd = `SHORTTERM-${parsed.data.bookingId.trim()}`;
        await applyReferralRegistrationRewards({
          newUserMaHd,
          newUserCoins: referralRewards.newUserCoins,
          referrerMaHd: referralRewards.referrerMaHd,
          referrerCoins: referralRewards.referrerCoins
        });
      } catch (coinError) {
        console.error("[internal/guest-bookings/import-paid] Referral coin grants failed", coinError);
        return response.json({
          ...cache,
          referralCoinsWarning: coinError instanceof Error ? coinError.message : "Referral coin grants failed"
        });
      }
    }

    return response.json({
      ...cache,
      stripeReceipt
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to import paid guest booking."
    });
  }
});

app.post("/internal/guest-bookings/notify-new", async (request, response) => {
  if (!isAuthorizedInternalRequest(request)) {
    return response.status(403).json({ error: "This endpoint only accepts internal requests." });
  }

  const parsed = hostelBookingNotifySchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid new hostel booking notify payload." });
  }

  try {
    await notifyHostelBookingCreated(parsed.data);
    return response.json({ ok: true });
  } catch (error) {
    console.error("[internal/guest-bookings/notify-new] failed", error);
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to notify new hostel booking."
    });
  }
});

app.post("/coins/sync", async (_request, response) => {
  try {
    const cache = await syncCoinsFromSheet();
    return response.json(cache);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to sync coins from Google Sheets"
    });
  }
});

app.post("/payments/sync", async (_request, response) => {
  try {
    const cache = await syncPaymentsFromSheet();
    return response.json(cache);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to sync payments from Google Sheets"
    });
  }
});

app.post("/fines/sync", async (_request, response) => {
  try {
    const cache = await syncFinesFromSheet();
    return response.json(cache);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to sync fines from Google Sheets"
    });
  }
});

app.get("/clients/cache", async (_request, response) => {
  const cache = await readCachedClients();

  if (!cache) {
    return response.status(404).json({ error: "No client cache available yet" });
  }

  return response.json(cache);
});

app.get("/coins/cache", async (_request, response) => {
  const cache = await readCachedCoins();

  if (!cache) {
    return response.status(404).json({ error: "No coins cache available yet" });
  }

  return response.json(cache);
});

app.get("/payments/cache", async (_request, response) => {
  const cache = await readCachedPayments();

  if (!cache) {
    return response.status(404).json({ error: "No payment cache available yet" });
  }

  return response.json(cache);
});

app.get("/fines/cache", async (_request, response) => {
  const cache = await readCachedFines();

  if (!cache) {
    return response.status(404).json({ error: "No fine cache available yet" });
  }

  return response.json(cache);
});

app.get("/clients", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  const client = await getActiveClientByEmail(parsed.data.email);

  if (!client) {
    return response.status(404).json({
      error: "No active client found for that email"
    });
  }

  return response.json(client);
});

app.get("/clients/referral", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const client = await getActiveClientByEmail(parsed.data.email);
    if (!client) {
      return response.status(404).json({
        error: "No active client found for that email"
      });
    }

    const marketing = await getReferralProgramPublicMarketing();
    return response.json({
      code: computeReferralCodeForEmail(parsed.data.email),
      ...marketing
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load referral info"
    });
  }
});

app.get("/auth/resolve-login", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const result = await resolvePortalLogin(parsed.data.email);
    return response.json(result);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to resolve portal login"
    });
  }
});

app.post("/auth/login", async (request, response) => {
  const parsed = portalPasswordLoginSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email and password are required."
    });
  }

  try {
    const result = await loginWithPortalPassword(parsed.data);
    return response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to log in.";
    const statusCode =
      message === "Only active users or approved app management emails can log in."
        ? 403
        : message === "Incorrect password for this email."
          ? 401
          : 400;

    return response.status(statusCode).json({ error: message });
  }
});

app.post("/auth/password-reset/request-code", async (request, response) => {
  const parsed = portalPasswordResetRequestSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "A valid email is required." });
  }

  try {
    await requestPortalPasswordReset({
      email: parsed.data.email,
      ip: request.get("x-forwarded-for") || request.ip || request.socket.remoteAddress || "unknown"
    });
    return response.json({
      ok: true,
      message: "If this email has portal access, a reset code has been sent."
    });
  } catch (error) {
    const statusCode = (error as Error & { statusCode?: number }).statusCode ?? 500;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to request a password reset code."
    });
  }
});

app.post("/auth/password-reset/confirm", async (request, response) => {
  const parsed = portalPasswordResetConfirmSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "A valid email, 6-digit code, and new password are required." });
  }

  try {
    const result = await confirmPortalPasswordReset(parsed.data);
    return response.json(result);
  } catch (error) {
    const statusCode = (error as Error & { statusCode?: number }).statusCode ?? 500;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to reset the password."
    });
  }
});

app.post("/auth/change-password", async (request, response) => {
  const parsed = portalPasswordChangeSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email, current password, and new password are required."
    });
  }

  try {
    const result = await changePortalPassword(parsed.data);
    return response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to change password.";
    const statusCode =
      message === "Only active users or approved app management emails can log in."
        ? 403
        : message === "Incorrect password for this email."
          ? 401
          : 400;

    return response.status(statusCode).json({ error: message });
  }
});

app.post("/auth/admin-set-password", async (request, response) => {
  const parsed = portalPasswordAdminSetSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid actor email, target email, and new password are required."
    });
  }

  try {
    const result = await adminSetPortalPassword(parsed.data);
    return response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to set password.";
    const statusCode = message.includes("Only app admins") || message.includes("Managers can only") ? 403 : 400;
    return response.status(statusCode).json({ error: message });
  }
});

const assignmentReviewActorSchema = z.object({ actorEmail: z.string().email() });
app.get("/cleaning/assignment-reviews", async (request, response) => {
  const parsed = assignmentReviewActorSchema.safeParse(request.query);
  if (!parsed.success) return response.status(400).json({ error: "Actor email is required." });
  try {
    return response.json({ reviews: await listAssignmentReviews(parsed.data.actorEmail, request.query.includeResolved === "true") });
  } catch (error) {
    return response.status((error as { statusCode?: number }).statusCode ?? 500).json({ error: (error as Error).message });
  }
});
app.get("/cleaning/assignment-reviews/:id", async (request, response) => {
  const parsed = assignmentReviewActorSchema.safeParse(request.query);
  if (!parsed.success) return response.status(400).json({ error: "Actor email is required." });
  try { return response.json(await getAssignmentReview(parsed.data.actorEmail, request.params.id)); }
  catch (error) { return response.status((error as { statusCode?: number }).statusCode ?? 500).json({ error: (error as Error).message }); }
});
app.get("/cleaning/tasks/:id/assignment-review", async (request, response) => {
  const parsed = assignmentReviewActorSchema.safeParse(request.query);
  if (!parsed.success) return response.status(400).json({ error: "Actor email is required." });
  try { return response.json(await getAssignmentReviewForTask(parsed.data.actorEmail, request.params.id)); }
  catch (error) { return response.status((error as { statusCode?: number }).statusCode ?? 500).json({ error: (error as Error).message }); }
});
app.post("/cleaning/assignment-reviews", async (request, response) => {
  const parsed = assignmentReviewActorSchema.extend({
    taskId: z.string().min(1).optional(), reviewId: z.string().min(1).optional(),
    body: z.string().trim().min(1).max(2000), action: z.enum(["comment", "resolve", "reopen"])
  }).refine(value => Boolean(value.taskId || value.reviewId)).safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "A task or review, actor email and a reason (1–2,000 characters) are required." });
  try { return response.json(await postAssignmentReview(parsed.data)); }
  catch (error) { return response.status((error as { statusCode?: number }).statusCode ?? 500).json({ error: (error as Error).message }); }
});

const cleaningAssignmentExemptionSchema = z.object({
  actorEmail: z.string().email(), targetEmail: z.string().email()
});
app.get("/manager/cleaning-assignment-exemption", async (request, response) => {
  const parsed = cleaningAssignmentExemptionSchema.safeParse(request.query);
  if (!parsed.success) return response.status(400).json({ error: "Valid actor and resident emails are required." });
  try {
    return response.json(await getOwnerCleaningAssignmentExemption(parsed.data.actorEmail, parsed.data.targetEmail));
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400)
      .json({ error: error instanceof Error ? error.message : "Unable to load cleaning exemption." });
  }
});
app.post("/manager/cleaning-assignment-exemption", async (request, response) => {
  const parsed = cleaningAssignmentExemptionSchema.extend({ exempt: z.boolean() }).safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Valid actor, resident and exemption status are required." });
  try {
    return response.json(await setOwnerCleaningAssignmentExemption(parsed.data));
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400)
      .json({ error: error instanceof Error ? error.message : "Unable to save cleaning exemption." });
  }
});

app.get("/account-lock-override", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const override = await getAccountLockOverride(parsed.data.email);
    return response.json({ override });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load account lock override"
    });
  }
});

app.post("/manager/account-lock-override", async (request, response) => {
  const parsed = accountLockOverrideSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid actor email, target email, and lock override payload are required."
    });
  }

  try {
    const result = await setAccountLockOverride(parsed.data);
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to update account lock override"
    });
  }
});

app.post("/manager/account-lock-override/batch", async (request, response) => {
  const parsed = accountLockOverrideBatchSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({
      error: parsed.error.issues[0]?.message ?? "A valid actor email and target email list are required."
    });
  }

  try {
    const results: Array<{ email: string; ok: boolean; error?: string }> = [];
    for (const targetEmail of parsed.data.targetEmails) {
      try {
        await setAccountLockOverride({
          actorEmail: parsed.data.actorEmail,
          targetEmail,
          unlocked: !parsed.data.forceLocked,
          forceLocked: parsed.data.forceLocked,
          note: parsed.data.forceLocked ? parsed.data.note : ""
        });
        results.push({ email: targetEmail.trim().toLowerCase(), ok: true });
      } catch (error) {
        results.push({
          email: targetEmail.trim().toLowerCase(),
          ok: false,
          error: error instanceof Error ? error.message : "Unable to update account lock override"
        });
      }
    }
    return response.json({ ok: true, attempted: parsed.data.targetEmails.length, results });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to update account lock overrides"
    });
  }
});

app.get("/support/group-context", async (request, response) => {
  const email = typeof request.query.email === "string" ? request.query.email : "";
  if (!email) {
    return response.status(400).json({ error: "Email is required" });
  }

  try {
    const context = await getClientGroupContext(email);
    return response.json(context);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to get group context"
    });
  }
});

app.get("/support/group-messages", async (request, response) => {
  const groupId = typeof request.query.groupId === "string" ? request.query.groupId : "";
  const email = typeof request.query.email === "string" ? request.query.email : "";

  if (!groupId || !email) {
    return response.status(400).json({ error: "groupId and email are required" });
  }

  try {
    const messages = await getGroupMessages({ groupId, viewerEmail: email });
    return response.json({ messages });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load group messages"
    });
  }
});

app.post("/support/group-messages", async (request, response) => {
  const parsed = groupMessageInputSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid group message payload" });
  }

  try {
    const result = await postGroupMessage({
      groupId: parsed.data.groupId,
      senderEmail: parsed.data.email,
      body: parsed.data.body,
      isAnonymous: parsed.data.isAnonymous ?? false,
      attachments: parsed.data.attachments
    });
    clearAllResidentNotificationCaches();
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to post group message"
    });
  }
});

app.post("/support/group-read", async (request, response) => {
  const parsed = groupReadInputSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid group read payload" });
  }

  try {
    const result = await markGroupRead({
      groupId: parsed.data.groupId,
      viewerEmail: parsed.data.email
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to mark group as read"
    });
  }
});

app.get("/auth/google/config", (_request, response) => {
  return response.json(getGooglePortalClientConfig());
});

app.post("/auth/google", async (request, response) => {
  const parsed = googlePortalLoginSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "A Google credential is required" });
  }

  try {
    const result = await resolveGooglePortalLogin(parsed.data.credential);
    return response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to verify Google sign-in";
    const statusCode = message.includes("not configured") ? 503 : 401;
    return response.status(statusCode).json({ error: message });
  }
});

app.get("/staff-access", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const staff = await listStaffAccess(parsed.data.email);
    return response.json({ staff });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load staff access"
    });
  }
});

app.post("/staff-access", async (request, response) => {
  const parsed = staffAccessMutationSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff access payload" });
  }

  try {
    const result = await upsertStaffAccess(parsed.data);
    if (parsed.data.password) {
      await setPortalPassword({
        email: parsed.data.targetEmail,
        password: parsed.data.password,
        mustChangePassword: true
      });
    }
    return response.json(result);
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to save staff access"
    });
  }
});

app.delete("/staff-access", async (request, response) => {
  const parsed = staffAccessRemovalSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff access removal payload" });
  }

  try {
    const result = await removeStaffAccess(parsed.data);
    return response.json(result);
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to remove staff access"
    });
  }
});

app.patch("/staff-access/self", async (request, response) => {
  const parsed = z.object({ actorEmail: z.string().email(), name: z.string().min(1) }).safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "actorEmail and name are required" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin", "mechanic"],
      "Only staff members can update their display name."
    );
    const result = await updateSelfName(parsed.data.actorEmail, parsed.data.name);
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to update display name"
    });
  }
});

app.get("/staff-access/permissions", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  const targetEmail = String(request.query.targetEmail ?? "");
  try {
    const permissions = await getManagerPermissions(actorEmail, targetEmail);
    return response.json({ permissions });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load permissions" });
  }
});

app.put("/staff-access/permissions", async (request, response) => {
  const { actorEmail, targetEmail, permissions } = request.body as {
    actorEmail: string;
    targetEmail: string;
    permissions: import("./staff-access.js").ManagerPermissions;
  };
  if (!actorEmail || !targetEmail || !permissions) {
    return response.status(400).json({ error: "actorEmail, targetEmail, and permissions are required" });
  }
  try {
    await setManagerPermissions(actorEmail, targetEmail, permissions);
    return response.json({ ok: true });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to save permissions" });
  }
});

app.get("/controller/ac", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const context = await getUserAcControllerContext(parsed.data.email);
    let comfort: AcComfortPublicStatus | null = null;
    try {
      comfort = await getAcComfortPublicStatus(parsed.data.email);
    } catch {
      comfort = null;
    }
    return response.json({ ...context, comfort });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load AC controller context"
    });
  }
});

app.post("/controller/ac/comfort-vote", async (request, response) => {
  const parsed = acComfortVoteSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "email and vote (HOT or COLD) are required" });
  }
  try {
    const result = await submitAcComfortVote(parsed.data);
    if (result.didCreateAlert) {
      invalidateStaffSupportNotificationCache();
    }
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to save comfort vote"
    });
  }
});

app.post("/manager/ac-comfort/dismiss", async (request, response) => {
  const parsed = acComfortDismissSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "actorEmail and alertId are required" });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    await dismissAcComfortAlert({ alertId: parsed.data.alertId });
    invalidateStaffSupportNotificationCache();
    return response.json({ ok: true });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to dismiss alert"
    });
  }
});

app.post("/manager/hostel-booking-alerts/dismiss", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      alertId: z.string().trim().min(1)
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "actorEmail and alertId are required" });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    await dismissHostelBookingAlert({ alertId: parsed.data.alertId });
    invalidateStaffSupportNotificationCache();
    return response.json({ ok: true });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to dismiss hostel booking alert"
    });
  }
});

app.post("/controller/ac/command", async (request, response) => {
  const parsed = acCommandSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AC command payload" });
  }

  try {
    const result = await sendAcCommand(parsed.data);
    const client = await getActiveClientByEmail(parsed.data.email);
    await appendControllerHistoryEntry({
      actorRole: "resident",
      actorEmail: parsed.data.email.trim().toLowerCase(),
      actorName: getResidentHistoryName(client, parsed.data.email),
      deviceType: "ac",
      deviceId: result.room.id,
      deviceLabel: result.room.label,
      branchId: result.room.id.toUpperCase().includes("D7") ? "D7" : "D2",
      action: result.action,
      timestamp: result.requestedAt
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to send AC command"
    });
  }
});

app.get("/controller/ac/rooms", async (_request, response) => {
  try {
    const rooms = await listPrivilegedAcRooms();
    return response.json({ rooms });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load AC rooms"
    });
  }
});

app.get("/manager/controller/devices", async (_request, response) => {
  try {
    const [devices, laundryConfigured] = await Promise.all([listAllDevices(), getConfiguredLaundryMachines()]);
    const mapById = new Map(laundryConfigured.map((m) => [m.id, m]));
    const laundry = (devices.laundry as Array<Record<string, unknown>>).map((entry) => {
      const id = String(entry.id ?? "");
      const cfg = mapById.get(id);
      return {
        ...entry,
        offlineForMaintenance: cfg?.offlineForMaintenance ?? false,
        durationMinutes: cfg?.durationMinutes ?? entry.durationMinutes,
        cooldownMinutes: cfg?.cooldownMinutes ?? entry.cooldownMinutes,
        updatedAt: cfg?.updatedAt ?? entry.updatedAt,
        updatedBy: cfg?.updatedBy ?? entry.updatedBy
      };
    });
    const cookers = await listCookerDevices();
    return response.json({ ...devices, laundry, cookers });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to list devices"
    });
  }
});

app.get("/manager/laundry/schedule", async (_request, response) => {
  try {
    const [calendars, machines] = await Promise.all([
      listLaundryCalendarsWithEvents(),
      getConfiguredLaundryMachines()
    ]);
    const now = new Date();
    const machineByCalendarId = new Map<string, (typeof machines)[number]>(
      machines.map((machine) => [machine.calendarId, machine])
    );
    
    const schedule = calendars.map(cal => {
      const machine = machineByCalendarId.get(cal.id) ?? null;
      // Sort events by start date
      const sortedEvents = [...cal.events].sort((a, b) => 
        new Date(a.start).getTime() - new Date(b.start).getTime()
      );
      
      const previous = sortedEvents
        .filter(e => new Date(e.end) < now)
        .slice(-5);
        
      const upcoming = sortedEvents
        .filter(e => new Date(e.end) >= now)
        .slice(0, 2);
        
      return {
        id: cal.id,
        summary: cal.summary,
        machineId: machine?.id ?? cal.id,
        label: machine?.label ?? cal.summary,
        branchId: machine?.branchId ?? null,
        type: machine?.type ?? null,
        durationMinutes: machine?.durationMinutes ?? null,
        cooldownMinutes: machine?.cooldownMinutes ?? 0,
        offlineForMaintenance: machine?.offlineForMaintenance ?? false,
        updatedAt: machine?.updatedAt ?? null,
        updatedBy: machine?.updatedBy ?? null,
        previous,
        upcoming
      };
    });
    
    return response.json(schedule);
  } catch (error) {
    return response.status(500).json({ 
      error: error instanceof Error ? error.message : "Unable to load laundry schedule" 
    });
  }
});

app.post("/controller/ac/rooms/command", async (request, response) => {
  const parsed = privilegedAcCommandSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid privileged AC command payload" });
  }

  try {
    const result = await sendAcCommandToRoom(parsed.data);
    await appendControllerHistoryEntry({
      actorRole: "manager",
      actorEmail: null,
      actorName: "Manager",
      deviceType: "ac",
      deviceId: result.room.id,
      deviceLabel: result.room.label,
      branchId: result.room.id.toUpperCase().includes("D7") ? "D7" : "D2",
      action: result.action,
      timestamp: result.requestedAt
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to send room AC command"
    });
  }
});

app.get("/controller/airfryer", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const context = await getUserAirFryerContext(parsed.data.email);
    return response.json(context);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load air fryer status"
    });
  }
});

app.post("/manager/laundry/machines/settings", async (request, response) => {
  const parsed = laundryMachineSettingsUpdateSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid laundry machine settings payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can update laundry machine settings."
    );
    const machine = await updateLaundryMachineSettings(parsed.data);
    return response.json({ machine });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to update laundry machine settings"
    });
  }
});

app.post("/manager/laundry/machines/maintenance", async (request, response) => {
  const parsed = laundryMachineMaintenanceSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid laundry maintenance payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can change laundry machine maintenance mode."
    );
    const machine = await setLaundryMachineMaintenanceMode(parsed.data);
    return response.json({ machine });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to update laundry maintenance mode"
    });
  }
});

app.get("/controller/laundry", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({ email: request.query.email });
  if (!parsed.success) {
    return response.status(400).json({ error: "Email is required" });
  }
  try {
    const data = await getActiveLaundryBooking(parsed.data.email);
    return response.json(data);
  } catch (error) {
    return response.status(500).json({ error: "Unable to check laundry booking" });
  }
});

app.post("/controller/airfryer/start", async (request, response) => {
  const parsed = airFryerStartSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid air fryer start payload" });
  }

  try {
    await assertResidentServiceBookingAllowed(parsed.data.email);
    const result = await startAirFryerUse(parsed.data);
    const client = await getActiveClientByEmail(parsed.data.email);
    await appendControllerHistoryEntry({
      actorRole: "resident",
      actorEmail: parsed.data.email.trim().toLowerCase(),
      actorName: getResidentHistoryName(client, parsed.data.email),
      deviceType: "airfryer",
      deviceId: "d7-airfryer",
      deviceLabel: "Airfryer D7",
      branchId: "D7",
      action: "TRIGGER",
      details: parsed.data.inspection,
      timestamp: result.usage.startedAt
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to start air fryer use"
    });
  }
});

app.get("/manager/controller/history", async (request, response) => {
  const limit = Number.parseInt(String(request.query.limit ?? "50"), 10);
  try {
    const entries = await listControllerHistory(limit);
    return response.json({ entries });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load controller history"
    });
  }
});

function resolveLaundryWebhookTarget(machineId: string) {
  const normalizedMachineId = machineId.toLowerCase();
  const key = process.env.IFTTT_WEBHOOK_KEY?.trim();

  const buildWebhookTarget = (eventName: string) => ({
    eventName,
    url: key ? `https://maker.ifttt.com/trigger/${encodeURIComponent(eventName)}/with/key/${key}` : ""
  });

  if (
    normalizedMachineId === "d7-dryer" ||
    normalizedMachineId === "d7_dryer" ||
    normalizedMachineId.includes("029mijq7")
  ) {
    return {
      eventName: "webhookdryerd7",
      url: "https://maker.ifttt.com/trigger/webhookdryerd7/json/with/key/cEVPzyXIMPZXbS8K5gZ2-KHWdKZgSRl_DspZFRHOvH2"
    };
  }

  if (
    normalizedMachineId === "d2-washer" ||
    normalizedMachineId === "d2_laundry" ||
    normalizedMachineId === "d2 laundry" ||
    normalizedMachineId.includes("p5cvikf3pn8292denaig3gmed0")
  ) {
    return buildWebhookTarget("wehbhookd2laundry");
  }

  if (
    normalizedMachineId === "d7-washer-horizontal" ||
    normalizedMachineId === "d7_washer_horizontal" ||
    normalizedMachineId === "d7_laundry" ||
    normalizedMachineId === "d7 laundry" ||
    normalizedMachineId.includes("iqido2c13cb85i2lsgq70qu59g")
  ) {
    return buildWebhookTarget(process.env.LAUNDRY_D7_WASHER_IFTTT_EVENT?.trim() || "d7washer");
  }

  if (
    normalizedMachineId === "d7-washer-paid" ||
    normalizedMachineId === "d7_washer_paid" ||
    normalizedMachineId === "d7_laundry_paid" ||
    normalizedMachineId === "d7_laundry_paid_(whirlpool)" ||
    normalizedMachineId === "d7 laundry paid" ||
    normalizedMachineId === "d7 laundry paid (whirlpool)" ||
    normalizedMachineId.includes("vmtcgatmh7irp19qsmrrbjsr34")
  ) {
    return {
      eventName: "webhookwasherpaidd7",
      url: "https://maker.ifttt.com/trigger/webhookwasherpaidd7/json/with/key/cEVPzyXIMPZXbS8K5gZ2-KHWdKZgSRl_DspZFRHOvH2"
    };
  }

  return {
    eventName: "",
    url: ""
  };
}

function getLaundryMachinePresentation(machineId: string) {
  const normalizedMachineId = machineId.trim().toLowerCase();

  if (
    normalizedMachineId === "d7-dryer" ||
    normalizedMachineId === "d7_dryer" ||
    normalizedMachineId.includes("029mijq7")
  ) {
    return { label: "Máy sấy D7", branchId: "D7" };
  }

  if (
    normalizedMachineId === "d7-washer-paid" ||
    normalizedMachineId === "d7_washer_paid" ||
    normalizedMachineId === "d7_laundry_paid" ||
    normalizedMachineId === "d7_laundry_paid_(whirlpool)" ||
    normalizedMachineId.includes("vmtcgatmh7irp19qsmrrbjsr34")
  ) {
    return { label: "Giặt D7 trả phí (Whirlpool)", branchId: "D7" };
  }

  if (
    normalizedMachineId === "d7-washer-horizontal" ||
    normalizedMachineId === "d7_washer_horizontal" ||
    normalizedMachineId === "d7_laundry" ||
    normalizedMachineId.includes("iqido2c13cb85i2lsgq70qu59g")
  ) {
    return { label: "Giặt lồng đứng D7", branchId: "D7" };
  }

  if (
    normalizedMachineId === "d2-washer" ||
    normalizedMachineId === "d2_laundry" ||
    normalizedMachineId.includes("p5cvikf3pn8292denaig3gmed0")
  ) {
    return { label: "Máy giặt D2", branchId: "D2" };
  }

  return { label: machineId, branchId: normalizedMachineId.includes("d7") ? "D7" : "D2" };
}

function getResidentHistoryName(client: Record<string, string> | null, fallbackEmail: string) {
  const candidate =
    client?.["Tên"] ??
    client?.["TÃªn"] ??
    client?.["Họ và tên"] ??
    client?.["Ho va ten"] ??
    "";

  return String(candidate).trim() || fallbackEmail.trim().toLowerCase();
}

app.post("/laundry/manual-trigger", async (request, response) => {
  const parsed = laundryTriggerSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid laundry trigger payload" });
  }

  const { email, machineId } = parsed.data;
  if (!email) {
    return response.status(400).json({ error: "Email is required for resident laundry trigger" });
  }
  if (!machineId) {
    return response.status(400).json({ error: "Machine ID is required for laundry trigger" });
  }

  try {
    const client = await getActiveClientByEmail(email);
    // 1. Verify active booking window
    const bookings = await getLaundryBookingsForEmail(email);
    const now = new Date();
    const currentBooking = bookings.find((b) => {
      const start = new Date(b.start);
      // const end = new Date(b.end); // No longer strictly needed for the window check
      const graceStart = new Date(start.getTime() - 10 * 60000);   // 10 mins early buffer
      const graceEnd = new Date(start.getTime() + 20 * 60000);     // 20 mins after the START buffer
      return now >= graceStart && now <= graceEnd;
    });

    if (!currentBooking) {
      return response.status(403).json({
        error: "No active booking found for this time slot (within the 10m early/20m late buffer window)."
      });
    }

    // 2. Map machineId to the correct webhook target
    const { eventName, url: iftttUrl } = resolveLaundryWebhookTarget(machineId);

    if (!eventName) {
      return response.status(400).json({ error: `Unsupported machine ID: ${machineId}` });
    }

    // 3. Trigger IFTTT Webhook
    if (!iftttUrl) {
      throw new Error("IFTTT_WEBHOOK_KEY is not configured in environment.");
    }
    const result = await fetch(iftttUrl, { method: "POST" });

    if (!result.ok) {
      throw new Error(`IFTTT trigger failed with status ${result.status}`);
    }

    const machinePresentation = getLaundryMachinePresentation(machineId);
    await appendControllerHistoryEntry({
      actorRole: "resident",
      actorEmail: email,
      actorName: getResidentHistoryName(client, email),
      deviceType: "laundry",
      deviceId: machineId,
      deviceLabel: machinePresentation.label,
      branchId: machinePresentation.branchId,
      action: "TRIGGER",
      details: eventName
    });

    return response.json({
      ok: true,
      message: `Triggered ${eventName} for ${machineId}`,
      booking: currentBooking.id
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to trigger laundry machine"
    });
  }
});

app.get("/coins", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const entries = await getCoinsForEmail(parsed.data.email);
    return response.json({
      email: parsed.data.email,
      entries
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load coin entries"
    });
  }
});

app.get("/payments", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const entries = await getPaymentsForEmail(parsed.data.email);
    return response.json({
      email: parsed.data.email,
      entries
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load payment entries"
    });
  }
});

app.get("/fines", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const entries = await getFinesForEmail(parsed.data.email);
    return response.json({
      email: parsed.data.email,
      entries
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load fine entries"
    });
  }
});

app.post("/manager/controller/laundry/trigger", async (request, response) => {
  const parsed = laundryTriggerSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid laundry trigger payload" });
  }

  const { machineId } = parsed.data;
  if (!machineId) {
    return response.status(400).json({ error: "Machine ID is required for laundry trigger" });
  }

  try {
    // 1. Map machineId to the correct webhook target
    const { eventName, url: iftttUrl } = resolveLaundryWebhookTarget(machineId);

    if (!eventName) {
      return response.status(400).json({ error: `Unsupported machine ID: ${machineId}` });
    }

    // 2. Trigger IFTTT Webhook (Manager bypasses booking check)
    if (!iftttUrl) {
      throw new Error("IFTTT_WEBHOOK_KEY is not configured.");
    }
    const result = await fetch(iftttUrl, { method: "POST" });

    if (!result.ok) {
      throw new Error(`IFTTT trigger failed with status ${result.status}`);
    }

    const machinePresentation = getLaundryMachinePresentation(machineId);
    await appendControllerHistoryEntry({
      actorRole: "manager",
      actorEmail: null,
      actorName: "Manager",
      deviceType: "laundry",
      deviceId: machineId,
      deviceLabel: machinePresentation.label,
      branchId: machinePresentation.branchId,
      action: "TRIGGER",
      details: eventName
    });

    return response.json({
      ok: true,
      message: `Manager triggered ${eventName} for ${machineId}`
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to trigger laundry machine"
    });
  }
});

app.post("/manager/controller/airfryer/trigger", async (request, response) => {
  try {
    const eventName = process.env.AIRFRYER_D7_IFTTT_EVENT || "webhookairfryer";
    const key = process.env.IFTTT_WEBHOOK_KEY;

    const iftttUrl = `https://maker.ifttt.com/trigger/${eventName}/with/key/${key}`;
    const result = await fetch(iftttUrl, { method: "POST" });

    if (!result.ok) {
       throw new Error(`IFTTT trigger failed with status ${result.status}`);
    }

    const machineId = String(request.body?.machineId ?? "d7-airfryer").trim() || "d7-airfryer";
    await appendControllerHistoryEntry({
      actorRole: "manager",
      actorEmail: null,
      actorName: "Manager",
      deviceType: "airfryer",
      deviceId: machineId,
      deviceLabel: "Airfryer D7",
      branchId: "D7",
      action: "TRIGGER",
      details: eventName
    });

    return response.json({ ok: true, message: "Airfryer triggered" });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to trigger airfryer"
    });
  }
});

app.post("/manager/controller/microwave/trigger", async (_request, response) => {
  const automationError = getBranchAutomationClosedError("D2");
  if (automationError) {
    return response.status(410).json({ error: automationError });
  }

  try {
    const eventName = process.env.MICROWAVE_D2_IFTTT_EVENT || "microwaveD2";
    const key = process.env.IFTTT_WEBHOOK_KEY;
    if (!key) {
      throw new Error("IFTTT_WEBHOOK_KEY is not configured.");
    }
    const iftttUrl = `https://maker.ifttt.com/trigger/${eventName}/json/with/key/${key}`;
    const result = await fetch(iftttUrl, { method: "POST" });
    if (!result.ok) {
      throw new Error(`IFTTT trigger failed with status ${result.status}`);
    }

    await appendControllerHistoryEntry({
      actorRole: "manager",
      actorEmail: null,
      actorName: "Manager",
      deviceType: "microwave",
      deviceId: "d2-microwave",
      deviceLabel: "Microwave D2",
      branchId: "D2",
      action: "TRIGGER",
      details: eventName
    });

    return response.json({ ok: true, message: "Microwave triggered" });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to trigger microwave"
    });
  }
});

app.get("/controller/microwave/d2", async (request, response) => {
  const email = String(request.query.email ?? "").trim().toLowerCase();
  if (!email) return response.status(400).json({ error: "email required" });
  try {
    const context = await getUserMicrowaveContext(email);
    return response.json(context);
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to load microwave status" });
  }
});

app.post("/controller/microwave/d2/trigger", async (request, response) => {
  const automationError = getBranchAutomationClosedError("D2");
  if (automationError) {
    return response.status(410).json({ error: automationError });
  }

  const email = String(request.body?.email ?? "").trim().toLowerCase();
  const inspection = String(request.body?.inspection ?? "").trim();

  try {
    await assertResidentServiceBookingAllowed(email);
    const result = await startMicrowaveUse({ email, inspection });
    const client = await getActiveClientByEmail(email);

    // Fire IFTTT webhook
    const eventName = process.env.MICROWAVE_D2_IFTTT_EVENT || "microwaveD2";
    const key = process.env.IFTTT_WEBHOOK_KEY;
    if (!key) throw new Error("IFTTT_WEBHOOK_KEY is not configured.");
    const iftttUrl = `https://maker.ifttt.com/trigger/${eventName}/json/with/key/${key}`;
    const iftttResult = await fetch(iftttUrl, { method: "POST" });
    if (!iftttResult.ok) throw new Error(`IFTTT trigger failed with status ${iftttResult.status}`);

    await appendControllerHistoryEntry({
      actorRole: "resident",
      actorEmail: email,
      actorName: getResidentHistoryName(client, email),
      deviceType: "microwave",
      deviceId: "d2-microwave",
      deviceLabel: "Microwave D2",
      branchId: "D2",
      action: "TRIGGER",
      details: inspection,
      timestamp: result.usage.startedAt
    });

    // Log to Google Sheet (best-effort)
    logMicrowaveUse(email, result.usage.startedByName, inspection).catch((err) => {
      console.error("[Microwave] Sheet log failed:", err);
    });

    return response.json({ ok: true, message: "Microwave triggered", cooldownMinutes: result.cooldownMinutes });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to trigger microwave"
    });
  }
});

app.get("/controller/cooker", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });
  if (!parsed.success) {
    return response.status(400).json({ error: "A valid email query parameter is required" });
  }
  try {
    return response.json(await getUserCookerContext(parsed.data.email));
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load cooker status"
    });
  }
});

app.post("/controller/cooker/on", async (request, response) => {
  const parsed = cookerOnSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Email, cooker id, and a live inspection photo are required" });
  }
  try {
    await assertResidentServiceBookingAllowed(parsed.data.email);
    const result = await startCookerUse(parsed.data);
    const client = await getActiveClientByEmail(parsed.data.email);
    await appendControllerHistoryEntry({
      actorRole: "resident",
      actorEmail: parsed.data.email.trim().toLowerCase(),
      actorName: getResidentHistoryName(client, parsed.data.email),
      deviceType: "cooker",
      deviceId: result.cooker.id,
      deviceLabel: result.cooker.label,
      branchId: result.session.branchId,
      action: "ON",
      details: parsed.data.confirmUnused ? "safety takeover + pre-use photo" : "pre-use cooker and kitchen photo",
      timestamp: result.session.startedAt
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to turn cooker on"
    });
  }
});

app.post("/controller/cooker/off", async (request, response) => {
  const parsed = cookerOffSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Email, cooker id, and a cleaned photo are required" });
  }
  try {
    const result = await stopCookerUse(parsed.data);
    const client = await getActiveClientByEmail(parsed.data.email);
    await appendControllerHistoryEntry({
      actorRole: "resident",
      actorEmail: parsed.data.email.trim().toLowerCase(),
      actorName: getResidentHistoryName(client, parsed.data.email),
      deviceType: "cooker",
      deviceId: result.cooker.id,
      deviceLabel: result.cooker.label,
      branchId: result.session.branchId,
      action: "OFF",
      details: "post-use cleaned photo",
      timestamp: result.session.endedAt ?? result.session.lastRequestedAt
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to turn cooker off"
    });
  }
});

app.post("/controller/cooker/reserve", async (request, response) => {
  const parsed = cookerReserveSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Email, cooker id, and start time are required" });
  }
  try {
    await assertResidentServiceBookingAllowed(parsed.data.email);
    return response.status(201).json(await createCookerReservation(parsed.data));
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to reserve cooker"
    });
  }
});

app.post("/controller/cooker/reservations/cancel", async (request, response) => {
  const parsed = cookerReservationCancelSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Email and reservation id are required" });
  }
  try {
    return response.json(await cancelCookerReservation(parsed.data));
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to cancel cooker reservation"
    });
  }
});

app.get("/controller/cooker/photo/:fileName", async (request, response) => {
  const email = String(request.query.email ?? "").trim().toLowerCase();
  const fileName = String(request.params.fileName ?? "");
  if (!email) {
    return response.status(400).json({ error: "email query parameter is required" });
  }
  try {
    const viewer = await resolvePortalLogin(email);
    const isStaff = Boolean(viewer.allowed && viewer.role && viewer.role !== "user");
    if (!isStaff && !(await canViewCookerPhoto(fileName, email))) {
      return response.status(403).json({ error: "You do not have access to this cooker photo." });
    }
    const photo = await getCookerPhotoAbsolutePath(fileName);
    return response.sendFile(photo.absolutePath);
  } catch (error) {
    return response.status(404).json({
      error: error instanceof Error ? error.message : "Cooker photo not found"
    });
  }
});

app.post("/manager/controller/cooker/command", async (request, response) => {
  const parsed = managerCookerCommandSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "machineId and action (ON or OFF) are required" });
  }
  try {
    if (parsed.data.actorEmail) {
      await requirePortalRole(
        parsed.data.actorEmail,
        ["manager", "owner", "app_admin"],
        "Only Cozoro team members can override the cooker."
      );
    }
    const result = await sendManagerCookerCommand(parsed.data);
    await appendControllerHistoryEntry({
      actorRole: "manager",
      actorEmail: parsed.data.actorEmail?.trim().toLowerCase() ?? null,
      actorName: "Manager",
      deviceType: "cooker",
      deviceId: result.cooker.id,
      deviceLabel: result.cooker.label,
      branchId: result.cooker.branchId,
      action: result.action,
      timestamp: result.requestedAt
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to send cooker command"
    });
  }
});

app.get("/manager/controller/cooker/inspections", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim().toLowerCase();
  if (!actorEmail) {
    return response.status(400).json({ error: "actorEmail query parameter is required" });
  }
  try {
    await requirePortalRole(
      actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers, owners, or the app admin can inspect cooker photos."
    );
    const limit = Number.parseInt(String(request.query.limit ?? "40"), 10);
    return response.json(await listCookerInspectionsForStaff(Number.isFinite(limit) ? limit : 40));
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to load cooker inspections"
    });
  }
});

app.post("/manager/controller/cooker/inspections/ticket", async (request, response) => {
  const parsed = cookerStaffInspectionTicketSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "actorEmail, sessionId, and action (reminder or fine) are required" });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers, owners, or the app admin can ticket cooker inspections."
    );
    return response.status(201).json(await issueStaffCookerInspectionTicket(parsed.data));
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to ticket cooker inspection"
    });
  }
});

app.get("/support/conversation", async (request, response) => {
  const parsed = supportResidentQuerySchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid email query parameter is required" });
  }

  try {
    const result = await getResidentSupportConversation(parsed.data.email);
    return response.json(result);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load support conversation"
    });
  }
});

app.post("/support/messages", async (request, response) => {
  const parsed = supportResidentMessageSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid support message payload" });
  }

  try {
    const result = await postResidentSupportMessage(parsed.data);
    let assistantMessage: Awaited<ReturnType<typeof tryAppendAssistantAfterResidentMessage>> = null;
    try {
      if (parsed.data.body || parsed.data.attachments?.length) {
        assistantMessage = await tryAppendAssistantAfterResidentMessage({
          conversationId: result.conversation.id,
          residentEmail: parsed.data.email
        });
      }
    } catch (assistantError) {
      console.warn("[support/messages] Assistant reply skipped", assistantError);
    }
    return response.status(201).json({ ...result, assistantMessage });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to send support message"
    });
  }
});

app.get("/support/attachments/:id", async (request, response) => {
  const email = typeof request.query.email === "string" ? request.query.email : "";
  if (!email) return response.status(400).json({ error: "Email is required" });
  try {
    const attachment = await getChatAttachmentForViewer(request.params.id ?? "", email);
    response.setHeader("Content-Type", attachment.mimeType);
    response.setHeader("Cache-Control", "private, max-age=3600");
    response.setHeader("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(attachment.fileName)}`);
    return response.sendFile(attachment.absolutePath);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load attachment";
    return response.status(message.includes("access") ? 403 : 404).json({ error: message });
  }
});

app.get("/support/notifications", async (request, response) => {
  const parsed = supportResidentQuerySchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid email query parameter is required" });
  }

  try {
    const result = await listResidentSupportNotifications(parsed.data.email);
    return response.json(result);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load support notifications"
    });
  }
});

app.post("/support/conversations/:id/read", async (request, response) => {
  const parsed = supportReadSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid support read payload" });
  }

  try {
    const readState = await markSupportConversationRead({
      conversationId: request.params.id,
      viewerEmail: parsed.data.email,
      viewerRole: "RESIDENT"
    });
    return response.json({ readState });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to mark support conversation as read"
    });
  }
});

app.get("/manager/support/conversations", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.query.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Only Cozoro team accounts can open the support inbox." });
  }

  try {
    const conversations = await listManagerInbox(parsed.data.operatorEmail);
    return response.json({ conversations });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load support inbox"
    });
  }
});

app.get("/manager/support/unread-counts", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.query.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Forbidden" });
  }

  try {
    const unreadCounts = await getGroupUnreadCounts(parsed.data.operatorEmail);
    return response.json({ unreadCounts });
  } catch (error) {
    return response.status(500).json({ error: "Unable to load unread counts" });
  }
});

app.get("/manager/support/notifications", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.query.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Only Cozoro team accounts can open staff notifications." });
  }

  try {
    const result = await listStaffSupportNotifications(parsed.data.operatorEmail);
    return response.json(result);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load staff notifications"
    });
  }
});

app.get("/manager/support/conversations/:id", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.query.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Only Cozoro team accounts can open this conversation." });
  }

  const id = request.params.id;
  const isGroup = id.startsWith("BRANCH_") || id.startsWith("FLOOR_") || id.startsWith("ROOM_");

  try {
    if (isGroup) {
      const messages = await getGroupMessages({ groupId: id, viewerEmail: parsed.data.operatorEmail });
      return response.json({
        conversation: {
          id,
          residentEmail: "group@cozorohome.com",
          residentName: id, // Frontend will handle formatting
          status: "OPEN",
          type: "GROUP"
        },
        messages
      });
    } else {
      const conversation = await getSupportConversationById(id);
      return response.json(conversation);
    }
  } catch (error) {
    return response.status(404).json({
      error: error instanceof Error ? error.message : "Unable to load conversation"
    });
  }
});

app.delete("/manager/support/conversations/:id", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.query.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Forbidden" });
  }

  try {
    const result = await ownerDeleteSupportConversation({
      operatorEmail: parsed.data.operatorEmail,
      conversationOrGroupId: request.params.id ?? ""
    });
    return response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to delete conversation";
    const status = msg.includes("Only owners") ? 403 : msg.toLowerCase().includes("not found") ? 404 : 400;
    return response.status(status).json({ error: msg });
  }
});

app.delete("/manager/support/messages/:messageId", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.query.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Forbidden" });
  }

  try {
    const result = await ownerDeleteSupportMessage({
      operatorEmail: parsed.data.operatorEmail,
      messageId: request.params.messageId ?? ""
    });
    return response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to delete message";
    const status = msg.includes("Only owners") ? 403 : msg.toLowerCase().includes("not found") ? 404 : 400;
    return response.status(status).json({ error: msg });
  }
});

app.post("/manager/support/messages", async (request, response) => {
  const parsed = supportOperatorMessageSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid manager support message payload" });
  }

  const id = parsed.data.conversationId;
  const isGroup = id.startsWith("BRANCH_") || id.startsWith("FLOOR_") || id.startsWith("ROOM_");

  try {
    if (isGroup) {
      const message = await postGroupMessage({
        groupId: id,
        senderEmail: parsed.data.operatorEmail,
        body: parsed.data.body,
        isAnonymous: false,
        attachments: parsed.data.attachments
      });
      return response.status(201).json({ message });
    } else {
      const result = await postOperatorSupportMessage(parsed.data);
      return response.status(201).json(result);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to send manager reply";
    const statusCode = message.includes("Only owner or manager") ? 403 : 400;
    return response.status(statusCode).json({ error: message });
  }
});

app.post("/manager/support/conversations/:id/ai-draft", async (request, response) => {
  const parsed = supportAiDraftSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "A valid operator email is required." });
  }

  const conversationId = request.params.id ?? "";
  if (
    conversationId.startsWith("BRANCH_") ||
    conversationId.startsWith("FLOOR_") ||
    conversationId.startsWith("ROOM_")
  ) {
    return response.status(400).json({ error: "AI reply drafts are available for resident conversations only." });
  }

  try {
    await requirePortalRole(
      parsed.data.operatorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers, owners, or app admins can generate support reply drafts."
    );
    const draft = await generateManagerSupportReplyDraft({
      conversationId,
      operatorEmail: parsed.data.operatorEmail
    });
    if (!draft) {
      return response.status(503).json({ error: "AI could not generate a reply right now. Please try again." });
    }
    return response.json({ draft });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to generate an AI reply.";
    const statusCode = message.includes("Only managers") ? 403 : message.toLowerCase().includes("not found") ? 404 : 400;
    return response.status(statusCode).json({ error: message });
  }
});

app.post("/manager/support/conversations/:id/status", async (request, response) => {
  const parsed = supportConversationStatusSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid support status payload" });
  }

  try {
    const conversation = await updateSupportConversationStatus({
      conversationId: request.params.id,
      operatorEmail: parsed.data.operatorEmail,
      status: parsed.data.status
    });
    return response.json({ conversation });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update support conversation";
    const statusCode = message.includes("Only owner or manager") ? 403 : 400;
    return response.status(statusCode).json({ error: message });
  }
});

app.post("/manager/support/conversations/:id/read", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.body?.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Only Cozoro team accounts can mark staff notifications." });
  }

  const id = request.params.id;
  const isGroup = id.startsWith("BRANCH_") || id.startsWith("FLOOR_") || id.startsWith("ROOM_");

  try {
    if (isGroup) {
      await markGroupRead({
        groupId: id,
        viewerEmail: parsed.data.operatorEmail
      });
      return response.json({ ok: true });
    } else {
      const readState = await markSupportConversationRead({
        conversationId: id,
        viewerEmail: parsed.data.operatorEmail,
        viewerRole: "STAFF"
      });
      return response.json({ readState });
    }
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to mark staff conversation as read"
    });
  }
});

app.post("/internal/web-leads/sync", async (request, response) => {
  if (!isAuthorizedInternalRequest(request)) {
    return response.status(403).json({ error: "Unauthorized" });
  }

  const parsed = z
    .object({
      conversationKey: z.string().min(4).max(120),
      guestMessage: z.string().min(1).max(8000),
      botMessage: z.string().min(1).max(8000),
      guestName: z.string().max(120).optional().nullable(),
      phone: z.string().max(48).optional().nullable(),
      facebook: z.string().max(191).optional().nullable(),
      otherContact: z.string().max(255).optional().nullable(),
      preferredBranch: z.string().max(8).optional().nullable(),
      stayMonths: z.number().int().min(1).max(36).optional().nullable(),
      moveInHint: z.string().max(120).optional().nullable(),
      occupationHint: z.string().max(64).optional().nullable(),
      lastQuoteVnd: z.number().int().nonnegative().optional().nullable(),
      summary: z.string().max(2000).optional().nullable()
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid web lead sync payload" });
  }

  try {
    const result = await syncWebLeadTurn(parsed.data);
    let donation: { skipped: boolean; reason?: string; id?: string; status?: string } | null = null;
    if ((parsed.data.occupationHint ?? "").trim().toLowerCase() === "donation") {
      try {
        donation = await ingestDonationFromWebLead({
          conversationKey: parsed.data.conversationKey,
          guestName: parsed.data.guestName,
          phone: parsed.data.phone,
          otherContact: parsed.data.otherContact,
          summary: parsed.data.summary,
          guestMessage: parsed.data.guestMessage
        });
      } catch (error) {
        donation = {
          skipped: true,
          reason: error instanceof Error ? error.message : "Unable to store donation request"
        };
      }
    }
    return response.json({ ok: true, ...result, donation });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to sync web lead chat"
    });
  }
});

const donationIngestSchema = z.object({
  externalKey: z.string().trim().min(4).max(120),
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email(),
  phone: z.string().trim().max(48).optional().nullable(),
  donationType: z.string().trim().min(1).max(40),
  donationDetail: z.string().trim().min(1).max(4000),
  eventName: z.string().trim().max(200).optional().nullable(),
  eventDetails: z.string().trim().max(4000).optional().nullable(),
  eventDate: z.string().trim().max(40).optional().nullable(),
  socialPlatform: z.string().trim().max(64).optional().nullable(),
  socialHandle: z.string().trim().max(120).optional().nullable(),
  socialLink: z.string().trim().max(500).optional().nullable(),
  returnOffer: z.string().trim().min(1).max(4000)
});

app.post("/internal/donations", async (request, response) => {
  if (!isAuthorizedInternalRequest(request)) {
    return response.status(403).json({ error: "Unauthorized" });
  }
  const parsed = donationIngestSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid donation payload" });
  }
  const eventDate =
    parseEventDate(parsed.data.eventDate) ||
    parseEventDate(parsed.data.eventDetails) ||
    null;
  try {
    const donationType = normalizeDonationType(parsed.data.donationType);
    if (!donationType) {
      return response.status(400).json({ error: "donationType must be cash or in-kind." });
    }
    const saved = await upsertDonationRequest({
      externalKey: parsed.data.externalKey,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? null,
      donationType,
      donationDetail: parsed.data.donationDetail,
      eventName: parsed.data.eventName ?? null,
      eventDetails: parsed.data.eventDetails ?? null,
      eventDate,
      socialPlatform: parsed.data.socialPlatform ?? null,
      socialHandle: parsed.data.socialHandle ?? null,
      socialLink: parsed.data.socialLink ?? null,
      returnOffer: parsed.data.returnOffer,
      source: "marketing"
    });
    return response.json({ ok: true, id: saved.id, status: saved.status, eventDate: saved.eventDate, unchanged: saved.unchanged });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to store donation request"
    });
  }
});

async function requireDonationStaff(email: string) {
  await requirePortalRole(
    email,
    ["manager", "owner", "app_admin"],
    "Only Cozoro managers and owners can review donation requests."
  );
}

app.get("/manager/donations", async (request, response) => {
  const operatorEmail = String(request.query.operatorEmail ?? "");
  const statusRaw = String(request.query.status ?? "").trim().toUpperCase();
  try {
    await requireDonationStaff(operatorEmail);
    const status =
      statusRaw === "PENDING" || statusRaw === "APPROVED" || statusRaw === "REJECTED"
        ? statusRaw
        : undefined;
    const requests = await listDonationRequests(status);
    return response.json({ requests });
  } catch (error) {
    const statusCode = (error as { statusCode?: number }).statusCode ?? 403;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to load donation requests"
    });
  }
});

app.get("/manager/donations/:id", async (request, response) => {
  const operatorEmail = String(request.query.operatorEmail ?? "");
  try {
    await requireDonationStaff(operatorEmail);
    const donation = await getDonationRequest(request.params.id ?? "");
    if (!donation) return response.status(404).json({ error: "Donation request not found" });
    return response.json({ request: donation });
  } catch (error) {
    const statusCode = (error as { statusCode?: number }).statusCode ?? 403;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to load donation request"
    });
  }
});

app.post("/manager/donations/:id/approve", async (request, response) => {
  const parsed = z
    .object({
      operatorEmail: z.string().email(),
      couponCount: z.coerce.number().int().min(1).max(20),
      termType: z.enum(["SHORT_TERM", "LONG_TERM"]),
      eventDate: z.string().trim().max(40).optional().nullable()
    })
    .safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid donation approval payload" });
  try {
    await requireDonationStaff(parsed.data.operatorEmail);
    const result = await approveDonationRequest({
      id: request.params.id ?? "",
      operatorEmail: parsed.data.operatorEmail,
      couponCount: parsed.data.couponCount,
      termType: parsed.data.termType,
      eventDate: parsed.data.eventDate
    });
    return response.json({ ok: true, ...result });
  } catch (error) {
    const statusCode = error instanceof DonationError ? error.statusCode : 403;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to approve donation request"
    });
  }
});

app.post("/manager/donations/:id/reject", async (request, response) => {
  const parsed = z
    .object({
      operatorEmail: z.string().email(),
      note: z.string().trim().max(2000).optional().nullable()
    })
    .safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid donation rejection payload" });
  try {
    await requireDonationStaff(parsed.data.operatorEmail);
    const donation = await rejectDonationRequest({
      id: request.params.id ?? "",
      operatorEmail: parsed.data.operatorEmail,
      note: parsed.data.note
    });
    return response.json({ ok: true, request: donation });
  } catch (error) {
    const statusCode = error instanceof DonationError ? error.statusCode : 403;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to reject donation request"
    });
  }
});

app.post("/manager/donations/:id/event-date", async (request, response) => {
  const parsed = z
    .object({
      operatorEmail: z.string().email(),
      eventDate: z.string().trim().min(8).max(40)
    })
    .safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid event date payload" });
  try {
    await requireDonationStaff(parsed.data.operatorEmail);
    const eventDate = parseEventDate(parsed.data.eventDate);
    if (!eventDate) return response.status(400).json({ error: "Event date must be YYYY-MM-DD." });
    const donation = await setDonationEventDate(request.params.id ?? "", eventDate);
    return response.json({ ok: true, request: donation });
  } catch (error) {
    const statusCode = error instanceof DonationError ? error.statusCode : 403;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to update event date"
    });
  }
});

app.post("/manager/donations/:id/resend-coupon-email", async (request, response) => {
  const parsed = z.object({ operatorEmail: z.string().email() }).safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid payload" });
  try {
    await requireDonationStaff(parsed.data.operatorEmail);
    const result = await resendDonationCouponEmail(request.params.id ?? "");
    return response.json({ ok: true, ...result });
  } catch (error) {
    const statusCode = error instanceof DonationError ? error.statusCode : 403;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to resend coupon email"
    });
  }
});

const donationCouponQuoteSchema = z.object({
  code: z.string().trim().min(4).max(32),
  termType: z.enum(["SHORT_TERM", "LONG_TERM"]),
  nightlyRates: z.array(z.coerce.number().nonnegative()).max(60).optional(),
  monthlyRentVnd: z.coerce.number().int().nonnegative().optional(),
  firstPaymentSubtotalVnd: z.coerce.number().int().nonnegative().optional().nullable(),
  depositVnd: z.coerce.number().int().nonnegative().optional().nullable(),
  otherDiscountVnd: z.coerce.number().int().nonnegative().optional().nullable(),
  maxDiscountVnd: z.coerce.number().int().nonnegative().optional().nullable()
});

app.post("/api/public/donation-coupons/quote", async (request, response) => {
  const parsed = donationCouponQuoteSchema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid coupon quote" });
  try {
    const quote = await quoteDonationCoupon(parsed.data);
    return response.json(quote);
  } catch (error) {
    const statusCode = error instanceof DonationError ? error.statusCode : 400;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to quote donation coupon"
    });
  }
});

app.post("/internal/donations/coupons/redeem", async (request, response) => {
  if (!isAuthorizedInternalRequest(request)) {
    return response.status(403).json({ error: "Unauthorized" });
  }
  const parsed = donationCouponQuoteSchema
    .extend({
      email: z.string().trim().email(),
      redemptionRef: z.string().trim().min(1).max(191)
    })
    .safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid coupon redemption" });
  try {
    const result = await redeemDonationCoupon(parsed.data);
    return response.json(result);
  } catch (error) {
    const statusCode = error instanceof DonationError ? error.statusCode : 400;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to redeem donation coupon"
    });
  }
});

app.post("/internal/donations/coupons/release", async (request, response) => {
  if (!isAuthorizedInternalRequest(request)) {
    return response.status(403).json({ error: "Unauthorized" });
  }
  const parsed = z
    .object({
      code: z.string().trim().min(4).max(32),
      redemptionRef: z.string().trim().min(1).max(191)
    })
    .safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid coupon release" });
  try {
    const result = await releaseDonationCoupon(parsed.data);
    return response.json({ ok: true, ...result });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to release donation coupon"
    });
  }
});

const stayPromoQuoteSchema = z.object({
  code: z.string().trim().min(3).max(32),
  termType: z.enum(["SHORT_TERM", "LONG_TERM"]),
  nights: z.coerce.number().int().positive().optional().nullable(),
  months: z.coerce.number().int().positive().optional().nullable(),
  branchId: z.string().trim().max(8).optional().nullable(),
  bedNumber: z.coerce.number().int().positive().optional().nullable(),
  nightlyRates: z.array(z.coerce.number().nonnegative()).max(60).optional(),
  staySubtotalVnd: z.coerce.number().int().nonnegative().optional().nullable(),
  monthlyRentVnd: z.coerce.number().int().nonnegative().optional().nullable(),
  firstPaymentSubtotalVnd: z.coerce.number().int().nonnegative().optional().nullable(),
  depositVnd: z.coerce.number().int().nonnegative().optional().nullable(),
  otherDiscountVnd: z.coerce.number().int().nonnegative().optional().nullable(),
  maxDiscountVnd: z.coerce.number().int().nonnegative().optional().nullable()
});

app.get("/manager/promo-codes", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  if (!actorEmail) return response.status(400).json({ error: "actorEmail is required" });
  try {
    const codes = await listStayPromoCodes(actorEmail);
    return response.json({ codes });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to list promo codes"
    });
  }
});

app.put("/manager/promo-codes", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      promo: z.object({
        id: z.string().trim().optional().nullable(),
        code: z.string().trim().min(3).max(32),
        label: z.string().trim().min(1).max(160),
        labelVi: z.string().trim().max(160).optional().nullable(),
        notes: z.string().trim().max(2000).optional().nullable(),
        termType: z.enum(["LONG_TERM", "SHORT_TERM", "BOTH"]),
        benefitType: z.enum(["FIXED_VND", "PERCENT_OFF", "WAIVE_UNITS"]),
        amountVnd: z.coerce.number().int().nonnegative().optional().nullable(),
        percentOff: z.coerce.number().int().min(0).max(100).optional().nullable(),
        benefitUnits: z.coerce.number().int().positive().optional().nullable(),
        maxUses: z.coerce.number().int().positive(),
        minNights: z.coerce.number().int().positive().optional().nullable(),
        minMonths: z.coerce.number().int().positive().optional().nullable(),
        allowedBeds: z
          .array(
            z.object({
              branchId: z.string().trim().min(1).max(8),
              bedNumber: z.coerce.number().int().positive()
            })
          )
          .max(80)
          .optional()
          .nullable(),
        enabled: z.boolean(),
        expiresAt: z.string().trim().optional().nullable()
      })
    })
    .safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid promo code payload" });
  try {
    const row = await upsertStayPromoCode(parsed.data.actorEmail, parsed.data.promo);
    return response.json({ ok: true, row });
  } catch (error) {
    const statusCode = error instanceof StayPromoError ? error.statusCode : 400;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to save promo code"
    });
  }
});

app.delete("/manager/promo-codes/:id", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  if (!actorEmail) return response.status(400).json({ error: "actorEmail is required" });
  try {
    const result = await deleteStayPromoCode(actorEmail, request.params.id ?? "");
    return response.json(result);
  } catch (error) {
    const statusCode = error instanceof StayPromoError ? error.statusCode : 400;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to delete promo code"
    });
  }
});

app.post("/api/public/promo-codes/quote", async (request, response) => {
  const parsed = stayPromoQuoteSchema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid promo quote" });
  try {
    const quote = await quoteStayPromoCode(parsed.data);
    return response.json(quote);
  } catch (error) {
    const statusCode = error instanceof StayPromoError ? error.statusCode : 400;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to quote promo code"
    });
  }
});

app.post("/internal/promo-codes/redeem", async (request, response) => {
  if (!isAuthorizedInternalRequest(request)) {
    return response.status(403).json({ error: "Unauthorized" });
  }
  const parsed = stayPromoQuoteSchema
    .extend({
      email: z.string().trim().email(),
      redemptionRef: z.string().trim().min(1).max(191)
    })
    .safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid promo redemption" });
  try {
    const result = await redeemStayPromoCode(parsed.data);
    return response.json(result);
  } catch (error) {
    const statusCode = error instanceof StayPromoError ? error.statusCode : 400;
    return response.status(statusCode).json({
      error: error instanceof Error ? error.message : "Unable to redeem promo code"
    });
  }
});

app.post("/internal/promo-codes/release", async (request, response) => {
  if (!isAuthorizedInternalRequest(request)) {
    return response.status(403).json({ error: "Unauthorized" });
  }
  const parsed = z
    .object({
      code: z.string().trim().min(3).max(32),
      redemptionRef: z.string().trim().min(1).max(191)
    })
    .safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid promo release" });
  try {
    const result = await releaseStayPromoCode(parsed.data);
    return response.json({ ok: true, ...result });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to release promo code"
    });
  }
});

app.get("/manager/web-leads", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.query.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Only Cozoro team accounts can open web AI chats." });
  }

  try {
    const conversations = await listWebLeadConversations();
    return response.json({ conversations });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load web lead chats"
    });
  }
});

app.get("/manager/web-leads/:id", async (request, response) => {
  const parsed = supportInboxQuerySchema.safeParse({
    operatorEmail: request.query.operatorEmail
  });

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Only Cozoro team accounts can open web AI chats." });
  }

  try {
    const detail = await getWebLeadConversation(request.params.id ?? "");
    if (!detail) {
      return response.status(404).json({ error: "Web lead conversation not found" });
    }
    return response.json(detail);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load web lead chat"
    });
  }
});

app.post("/manager/web-leads/:id/status", async (request, response) => {
  const parsed = z
    .object({
      operatorEmail: z.string().email(),
      status: z.enum(["OPEN", "CLOSED"])
    })
    .safeParse(request.body);

  if (!parsed.success || !(await isPrivilegedSupportOperator(parsed.data.operatorEmail))) {
    return response.status(403).json({ error: "Forbidden" });
  }

  try {
    const conversation = await updateWebLeadStatus(request.params.id ?? "", parsed.data.status);
    return response.json({
      conversation: {
        id: conversation.id,
        status: conversation.status
      }
    });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to update web lead status"
    });
  }
});

app.get("/staff/clients", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.actorEmail
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid actorEmail query parameter is required" });
  }

  try {
    await requirePortalRole(
      parsed.data.email,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can open the client workspace."
    );
    const clients = await getManagerClients();
    return response.json({ clients });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load staff clients"
    });
  }
});

app.get("/staff/inactive-clients", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const clients = await getManagerInactiveClients();
    return response.json({ clients });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load inactive clients" });
  }
});

app.get("/staff/clients/duplicates", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const duplicates = await getDuplicateActiveClients();
    return response.json({ duplicates });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load duplicate clients" });
  }
});

app.post("/staff/clients/set-inactive", async (request, response) => {
  const actorEmail = String(request.body?.actorEmail ?? "");
  const maHd = String(request.body?.maHd ?? "").trim();
  const rowNumberRaw = request.body?.rowNumber;
  const email = String(request.body?.email ?? "").trim();
  const rowNumber = typeof rowNumberRaw === "number"
    ? rowNumberRaw
    : Number.parseInt(String(rowNumberRaw ?? ""), 10);
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    // Prefer row-number based writes: maHd is unreliable because Google Sheets
    // renders large numeric contract codes as scientific notation, so two
    // different codes can collide on the displayed string.
    if (Number.isInteger(rowNumber) && rowNumber >= 2) {
      await updateClientColumnsByRowNumber(rowNumber, { "Hiện còn ở": "-1" }, email || undefined);
      const targetEmail = email.trim().toLowerCase();
      if (targetEmail) {
        await syncClientsFromSheet().catch(() => null);
        await purgeResidentCleaningScheduleIfIneligible(targetEmail, {
          reason: "set-inactive"
        }).catch((error) => {
          console.warn(
            `[cleaning-purge] set-inactive failed for ${targetEmail}:`,
            error instanceof Error ? error.message : error
          );
        });
      }
      return response.json({ ok: true });
    }
    if (!maHd) return response.status(400).json({ error: "maHd or rowNumber is required" });
    await updateClientColumns(maHd, { "Hiện còn ở": "-1" });
    {
      const targetEmail = email.trim().toLowerCase();
      if (targetEmail) {
        await syncClientsFromSheet().catch(() => null);
        await purgeResidentCleaningScheduleIfIneligible(targetEmail, {
          reason: "set-inactive"
        }).catch((error) => {
          console.warn(
            `[cleaning-purge] set-inactive failed for ${targetEmail}:`,
            error instanceof Error ? error.message : error
          );
        });
      }
    }
    return response.json({ ok: true });
  } catch (error) {
    return response.status(400).json({ error: error instanceof Error ? error.message : "Unable to mark contract inactive" });
  }
});

app.get("/staff/client-cleaning-statistics", async (request, response) => {
  const parsed = staffClientQuerySchema.extend({
    details: z.enum(["true", "false"]).optional(), offset: z.coerce.number().int().min(0).max(100000).optional()
  }).safeParse(request.query);
  if (!parsed.success) return response.status(400).json({ error: "Valid actor, contract and pagination parameters are required." });
  try {
    return response.json(await getClientCleaningStatistics({ ...parsed.data, details: parsed.data.details === "true" }));
  } catch (error) {
    return response.status((error as { statusCode?: number }).statusCode ?? 403).json({ error: (error as Error).message });
  }
});

app.get("/staff/client-workspace", async (request, response) => {
  const parsed = staffClientQuerySchema.safeParse({
    actorEmail: request.query.actorEmail,
    maHd: request.query.maHd
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid actorEmail and maHd are required" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can open the client workspace."
    );

    const clients = await getManagerClients();
    const client = clients.find((entry) => entry.maHd === parsed.data.maHd);

    if (!client) {
      return response.status(404).json({ error: "Client not found." });
    }

    const [coins, payments, fines, laundry] = await Promise.all([
      getCoinsForEmail(client.email),
      getPaymentsForEmail(client.email),
      getFinesForEmail(client.email),
      getLaundryBookingsForEmail(client.email)
    ]);

    return response.json({
      client,
      stats: {
        laundry: [...laundry].sort((left, right) => right.start.localeCompare(left.start)),
        coins,
        payments,
        fines
      }
    });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load the client workspace"
    });
  }
});

app.post("/staff/client-sheet-update", async (request, response) => {
  const parsed = staffClientUpdateSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff client update payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can update client records."
    );
    const normalizedValues = normalizeSheetUpdateValues(parsed.data.values);
    const cache = await runWithWriteGuard({
      key: createWriteGuardKey("/staff/client-sheet-update", {
        actorEmail: parsed.data.actorEmail,
        maHd: parsed.data.maHd,
        values: normalizedValues
      }),
      duplicateMessage: "The same client update was just submitted. Please wait a few seconds.",
      action: () => updateClientColumns(parsed.data.maHd, normalizedValues)
    });

    const packageExpiryKey = Object.keys(normalizedValues).find((key) => {
      const n = key.replace(/\s+/g, " ").toLowerCase();
      return n.includes("hết hạn gói") || n.includes("het han goi");
    });
    const packageExpiryRaw = packageExpiryKey ? String(normalizedValues[packageExpiryKey] ?? "").trim() : "";
    if (packageExpiryRaw) {
      try {
        const managerClients = await getManagerClients();
        const client = managerClients.find((entry) => entry.maHd === parsed.data.maHd);
        if (client?.email) {
          await setAccountNextPaymentForEmail({
            email: client.email,
            nextPaymentDateDdMmYyyy: packageExpiryRaw,
            sourceContractCode: parsed.data.maHd,
            updatedBy: parsed.data.actorEmail,
            syncClientSheet: false
          });
        }
      } catch (error) {
        console.warn(
          `[client-sheet-update] could not sync AccountNextPayment for ${parsed.data.maHd}:`,
          error instanceof Error ? error.message : error
        );
      }
    }

    return response.json(cache);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to update client data"
    });
  }
});

app.post("/staff/support/messages", async (request, response) => {
  const parsed = staffSupportDirectMessageSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff support message payload" });
  }

  try {
    const result = await postOperatorSupportMessageToResident(parsed.data);
    return response.status(201).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to send staff message";
    return response.status(message.includes("Only") ? 403 : 400).json({ error: message });
  }
});

app.get("/staff/support/conversation", async (request, response) => {
  const parsed = staffClientChatQuerySchema.safeParse({
    actorEmail: request.query.actorEmail,
    residentEmail: request.query.residentEmail
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff support conversation query" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can open client chat."
    );
    const result = await getResidentSupportConversation(parsed.data.residentEmail);
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load client chat"
    });
  }
});

app.post("/staff/coins/update", async (request, response) => {
  const parsed = staffCoinUpdateSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff coin update payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can edit coin entries."
    );
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/staff/coins/update", parsed.data),
      duplicateMessage: "The same coin update was just submitted. Please wait a few seconds.",
      action: () => updateCoinSheetEntry({
        email: parsed.data.email,
        timestamp: parsed.data.timestamp,
        transactionCode: parsed.data.transactionCode,
        values: parsed.data.values
      })
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to update coin entry"
    });
  }
});

app.post("/staff/payments/update", async (request, response) => {
  const parsed = staffPaymentUpdateSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff payment update payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can edit payment entries."
    );
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/staff/payments/update", parsed.data),
      duplicateMessage: "The same payment update was just submitted. Please wait a few seconds.",
      action: () => updatePaymentSheetEntry({
        email: parsed.data.email,
        timestamp: parsed.data.timestamp,
        amount: parsed.data.amount,
        purpose: parsed.data.purpose,
        values: parsed.data.values,
        updatedBy: parsed.data.actorEmail
      })
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to update payment entry"
    });
  }
});

app.post("/staff/fines/update", async (request, response) => {
  const parsed = staffFineUpdateSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff fine update payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can edit fine entries."
    );
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/staff/fines/update", parsed.data),
      duplicateMessage: "The same fine update was just submitted. Please wait a few seconds.",
      action: () => updateFineSheetEntry({
        email: parsed.data.email,
        timestamp: parsed.data.timestamp,
        content: parsed.data.content,
        values: parsed.data.values
      })
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to update fine entry"
    });
  }
});

app.post("/staff/coins/delete", async (request, response) => {
  const parsed = staffCoinDeleteSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff coin delete payload" });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Only Cozoro team members can delete coin entries.");
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/staff/coins/delete", parsed.data),
      duplicateMessage: "The same coin delete was just submitted. Please wait a few seconds.",
      action: () => deleteCoinSheetEntry({
        email: parsed.data.email,
        timestamp: parsed.data.timestamp,
        transactionCode: parsed.data.transactionCode
      })
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({ error: error instanceof Error ? error.message : "Unable to delete coin entry" });
  }
});

app.post("/staff/payments/delete", async (request, response) => {
  const parsed = staffPaymentDeleteSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff payment delete payload" });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Only Cozoro team members can delete payment entries.");
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/staff/payments/delete", parsed.data),
      duplicateMessage: "The same payment delete was just submitted. Please wait a few seconds.",
      action: () => deletePaymentSheetEntry({
        email: parsed.data.email,
        timestamp: parsed.data.timestamp,
        amount: parsed.data.amount,
        purpose: parsed.data.purpose
      })
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({ error: error instanceof Error ? error.message : "Unable to delete payment entry" });
  }
});

app.post("/staff/fines/delete", async (request, response) => {
  const parsed = staffFineDeleteSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff fine delete payload" });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Only Cozoro team members can delete fine entries.");
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/staff/fines/delete", parsed.data),
      duplicateMessage: "The same fine delete was just submitted. Please wait a few seconds.",
      action: () => deleteFineSheetEntry({
        email: parsed.data.email,
        timestamp: parsed.data.timestamp,
        content: parsed.data.content
      })
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({ error: error instanceof Error ? error.message : "Unable to delete fine entry" });
  }
});

app.post("/staff/laundry/delete", async (request, response) => {
  const schema = z.object({ actorEmail: z.string().email(), calendarId: z.string().min(1), eventId: z.string().min(1) });
  const parsed = schema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid payload" });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Only Cozoro team members can remove laundry entries.");
    const result = await staffDeleteLaundryBooking({ calendarId: parsed.data.calendarId, eventId: parsed.data.eventId });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({ error: error instanceof Error ? error.message : "Unable to delete laundry entry" });
  }
});

app.post("/staff/laundry/update", async (request, response) => {
  const parsed = staffLaundryUpdateSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff laundry update payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can edit laundry entries."
    );
    const result = await updateLaundryBookingEntry(parsed.data);
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to update laundry entry"
    });
  }
});

app.get("/manager/clients", async (_request, response) => {
  try {
    const clients = await getManagerClients();
    return response.json({ clients });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load manager clients"
    });
  }
});

app.get("/manager/fines", async (_request, response) => {
  try {
    const entries = await getManagerFines();
    return response.json({ entries });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load manager fines"
    });
  }
});

app.post("/manager/coins/adjust", async (request, response) => {
  const parsed = managerCoinAdjustmentSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid manager coin adjustment payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.operator.trim(),
      ["manager", "owner", "app_admin"],
      "Only managers or owners can adjust client coins."
    );
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/coins/adjust", parsed.data),
      duplicateMessage: "This coin adjustment was just submitted. Please wait a few seconds.",
      action: () => managerAdjustCoins(parsed.data)
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to adjust client coins"
    });
  }
});

app.post("/manager/payments/create", async (request, response) => {
  const parsed = managerPaymentReceiptCreateSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid payment receipt payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers and owners can create payment receipts."
    );

    let receiver = parsed.data.receiver;
    if (!receiver) {
      const staffName = await getStaffName(parsed.data.actorEmail);
      if (staffName) {
        receiver = staffName;
      } else {
        const allClients = await getManagerClients();
        const actorAsClient = allClients.find(
          (c) => c.email.trim().toLowerCase() === parsed.data.actorEmail.trim().toLowerCase()
        );
        receiver = actorAsClient?.name?.trim() || parsed.data.actorEmail;
      }
    }

    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/payments/create", {
        ...parsed.data,
        receiver
      }),
      duplicateMessage: "This payment receipt was just submitted. Please wait a few seconds.",
        action: () =>
        managerCreatePaymentReceipt({
          maHd: parsed.data.maHd,
          amount: parsed.data.amount,
          purpose: parsed.data.purpose,
          details: parsed.data.details,
          payer: parsed.data.payer,
          receiver,
          branch: parsed.data.branch,
          recipientEmail: parsed.data.recipientEmail,
          memberTier: parsed.data.memberTier,
          currentCoins: parsed.data.currentCoins,
          discountAmount: parsed.data.discountAmount,
          discountCondition: parsed.data.discountCondition,
          nextPaymentDate: parsed.data.nextPaymentDate,
          planKind: parsed.data.planKind
        })
    });

    let emailSent = false;
    let emailError: string | undefined;
    try {
      await sendPaymentReceiptCustomerEmail({
        to: result.clientEmail,
        clientName: result.clientName,
        amount: result.amount,
        purpose: result.purpose,
        details: result.details,
        payer: result.payer,
        receiver: result.receiver,
        contractCode: result.contractCode,
        branch: result.branch,
        bed: result.bed
      });
      emailSent = true;
    } catch (error) {
      emailError = error instanceof Error ? error.message : "Unable to send receipt email";
      console.error("[payments/create] receipt email failed:", emailError);
    }

    return response.status(201).json({ ...result, emailSent, emailError });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to create payment receipt"
    });
  }
});

app.post("/manager/payments/create-manual", async (request, response) => {
  const parsed = managerManualPaymentReceiptCreateSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid manual payment receipt payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers and owners can create payment receipts."
    );
    let receiver = parsed.data.receiver?.trim();
    if (!receiver) {
      const staffName = await getStaffName(parsed.data.actorEmail);
      receiver = staffName?.trim() || parsed.data.actorEmail;
    }

    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/payments/create-manual", {
        ...parsed.data,
        receiver
      }),
      duplicateMessage: "This payment receipt was just submitted. Please wait a few seconds.",
      action: () =>
        managerCreateManualPaymentReceipt({
          amount: parsed.data.amount,
          purpose: parsed.data.purpose,
          fullName: parsed.data.fullName,
          recipientEmail: parsed.data.recipientEmail,
          branch: parsed.data.branch,
          payer: parsed.data.payer,
          receiver,
          details: parsed.data.details,
          memberTier: parsed.data.memberTier,
          currentCoins: parsed.data.currentCoins,
          discountAmount: parsed.data.discountAmount,
          discountCondition: parsed.data.discountCondition,
          contractCode: parsed.data.contractCode,
          bed: parsed.data.bed,
          nextPaymentDate: parsed.data.nextPaymentDate,
          planKind: parsed.data.planKind
        })
    });

    let emailSent = false;
    let emailError: string | undefined;
    try {
      await sendPaymentReceiptCustomerEmail({
        to: result.clientEmail,
        clientName: result.clientName,
        amount: result.amount,
        purpose: result.purpose,
        details: result.details,
        payer: result.payer,
        receiver: result.receiver,
        contractCode: result.contractCode,
        branch: result.branch,
        bed: result.bed
      });
      emailSent = true;
    } catch (error) {
      emailError = error instanceof Error ? error.message : "Unable to send receipt email";
      console.error("[payments/create-manual] receipt email failed:", emailError);
    }

    return response.status(201).json({ ...result, emailSent, emailError });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to create manual payment receipt"
    });
  }
});

app.post("/cozoro-member/upgrade", async (request, response) => {
  const parsed = cozoroMemberUpgradeSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid Cozoro Member upgrade payload" });
  }

  try {
    const result = await upgradeCozoroMemberByCoins(parsed.data);
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to upgrade Cozoro Member"
    });
  }
});

app.post("/manager/fines", async (request, response) => {
  const parsed = managerFineCreateSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid manager fine payload" });
  }

  try {
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/fines", parsed.data),
      duplicateMessage: "This fine creation request was just submitted. Please wait a few seconds.",
      action: () => managerCreateFine(parsed.data)
    });
    let emailSent = false;
    let emailError: string | undefined;
    try {
      await sendFineTicketEmail({
        to: result.clientEmail,
        clientName: result.clientName,
        amountVnd: result.amount,
        content: result.content,
        description: result.description,
        location: result.location,
        dueDate: result.dueDate,
        eventAt: result.eventAt,
        operator: parsed.data.operator,
        attachments: result.attachments
      });
      emailSent = true;
    } catch (emailErr) {
      emailError = emailErr instanceof Error ? emailErr.message : "Unable to send fine email";
      console.error("[manager/fines] email send failed", emailErr);
    }
    return response.status(201).json({
      ...result,
      emailSent,
      emailError
    });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to create manager fine"
    });
  }
});

app.post("/staff/fines/upload-image", async (request, response) => {
  const parsed = fineImageUploadSchema.safeParse(request.body);

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid fine evidence upload payload";
    return response.status(400).json({ error: message });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers, owners, or the app admin can upload fine evidence."
    );

    const result = await uploadFineImageToDrive({
      maHd: parsed.data.maHd,
      clientName: parsed.data.clientName?.trim() || parsed.data.maHd,
      uploadedBy: parsed.data.actorEmail,
      fileName: parsed.data.fileName,
      mimeType: parsed.data.mimeType,
      base64Data: parsed.data.dataBase64
    });

    return response.status(201).json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to upload fine evidence"
    });
  }
});

app.post("/manager/fines/resolve", async (request, response) => {
  const parsed = managerFineResolveSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid manager fine resolution payload" });
  }

  try {
    const result = await managerResolveFineDispute(parsed.data);
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to resolve fine dispute"
    });
  }
});

app.post("/manager/ai-chat", async (request, response) => {
  const parsed = z.object({
    operatorEmail: z.string().email(),
    language: z.enum(["en", "vi"]).optional(),
    history: z.array(z.object({ role: z.enum(["user", "model"]), text: z.string() })).min(1)
  }).safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI chat payload" });
  }

  try {
    const result = await handleManagerAiChat(parsed.data.operatorEmail, parsed.data.history as AiChatMessage[], {
      language: parsed.data.language
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "AI assistant error"
    });
  }
});

app.get("/manager/ai-manager", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  try {
    const status = await getAiManagerStatus(actorEmail);
    return response.json(status);
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load AI Manager status"
    });
  }
});

app.put("/manager/ai-manager", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      enabled: z.boolean().optional(),
      email: z.string().email().optional(),
      displayName: z.string().trim().min(1).max(80).optional(),
      mode: z.enum(["report_only", "assist"]).optional(),
      capabilities: z
        .object({
          ownerReports: z.boolean().optional(),
          answerChat: z.boolean().optional(),
          manageFines: z.boolean().optional(),
          scheduleAssignment: z.boolean().optional()
        })
        .optional(),
      reportEmails: z.array(z.string().email()).max(20).optional(),
      intervalHours: z.coerce.number().int().min(1).max(168).optional(),
      password: z.string().min(8).max(128).optional()
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager settings payload." });
  }

  try {
    const { actorEmail, ...patch } = parsed.data;
    const config = await updateAiManagerSettings(actorEmail, patch);
    return response.json({ ok: true, config });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to update AI Manager settings"
    });
  }
});

app.post("/manager/ai-manager/ensure-account", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      password: z.string().min(8).max(128).optional()
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager account payload." });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["owner", "app_admin"],
      "Only owners or app admins can provision the AI Manager account."
    );
    const result = await ensureAiManagerAccount({
      actorEmail: parsed.data.actorEmail,
      password: parsed.data.password
    });
    return response.json({
      ok: true,
      config: result.config,
      passwordSet: result.passwordSet,
      // Only return a generated password once at provision time.
      generatedPassword: result.generatedPassword ?? null
    });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to provision AI Manager account"
    });
  }
});

app.post("/manager/ai-manager/run", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      force: z.boolean().optional()
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager run payload." });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["owner", "app_admin"],
      "Only owners or app admins can run the AI Manager."
    );
    // Ensure enabled for a manual owner-triggered report even if currently off,
    // without permanently flipping the stored enabled flag.
    const result = await runAiManagerTick({ trigger: "manual", force: parsed.data.force !== false });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "AI Manager run failed"
    });
  }
});

app.get("/manager/ai-manager/reports", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  const limit = Number(request.query.limit ?? 20);
  try {
    await requirePortalRole(
      actorEmail,
      ["owner", "app_admin", "manager"],
      "Only staff can view AI Manager reports."
    );
    const reports = await listAiManagerReports(Number.isFinite(limit) ? limit : 20);
    return response.json({ reports });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load AI Manager reports"
    });
  }
});

app.get("/manager/ai-manager/action-logs", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  const limit = Number(request.query.limit ?? 40);
  try {
    await requirePortalRole(
      actorEmail,
      ["owner", "app_admin", "manager"],
      "Only staff can view AI Manager action logs."
    );
    const actionLogs = await listAiManagerActionLogs(Number.isFinite(limit) ? limit : 40);
    return response.json({ actionLogs });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load AI Manager action logs"
    });
  }
});

app.put("/manager/ai-manager/action-logs/:id/feedback", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      rating: z.enum(["like", "dislike"]),
      guide: z.string().max(2000).optional()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager feedback payload." });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["owner", "app_admin"],
      "Only owners or app admins can rate AI Manager actions."
    );
    const feedback = await upsertAiManagerActionFeedback({
      actorEmail: parsed.data.actorEmail,
      actionLogId: String(request.params.id ?? ""),
      rating: parsed.data.rating,
      guide: parsed.data.guide
    });
    return response.json({ ok: true, feedback });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save feedback";
    const status = message.includes("not found") ? 404 : message.includes("Only") ? 403 : 400;
    return response.status(status).json({ error: message });
  }
});

app.get("/manager/ai-manager/feedback", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  const limit = Number(request.query.limit ?? 40);
  try {
    await requirePortalRole(
      actorEmail,
      ["owner", "app_admin", "manager"],
      "Only staff can view AI Manager feedback."
    );
    const feedback = await listAiManagerFeedback(Number.isFinite(limit) ? limit : 40);
    return response.json({ feedback });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load AI Manager feedback"
    });
  }
});

app.get("/manager/ai-manager/reports/:id", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  try {
    await requirePortalRole(
      actorEmail,
      ["owner", "app_admin", "manager"],
      "Only staff can view AI Manager reports."
    );
    const report = await getAiManagerReport(String(request.params.id ?? ""));
    if (!report) {
      return response.status(404).json({ error: "Report not found." });
    }
    return response.json({ report });
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load AI Manager report"
    });
  }
});

app.get("/manager/ai-manager/usage", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim().toLowerCase();
  const days = Math.min(365, Math.max(1, Number.parseInt(String(request.query.days ?? "30"), 10) || 30));
  try {
    await requirePortalRole(
      actorEmail,
      ["owner", "app_admin"],
      "Only owners or app admins can view AI Manager token usage."
    );
    return response.json(await getAiManagerUsageAnalytics(days));
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to load AI Manager usage."
    });
  }
});

app.get("/manager/ai-manager/inbox", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim().toLowerCase();
  try {
    const summary = await getAiManagerInboxSummary(actorEmail);
    return response.json(summary);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to load AI Manager inbox."
    });
  }
});

app.post("/manager/ai-manager/inbox/:id/choose", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      choiceId: z.string().trim().min(1).max(64),
      ownerReply: z.string().max(2000).optional(),
      actorName: z.string().trim().max(80).optional()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager inbox choice payload." });
  }
  try {
    const topic = await resolveAiManagerInboxChoice({
      actorEmail: parsed.data.actorEmail,
      itemId: String(request.params.id ?? ""),
      choiceId: parsed.data.choiceId,
      ownerReply: parsed.data.ownerReply,
      actorName: parsed.data.actorName
    });
    return response.json({ ok: true, topic, item: topic });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to resolve escalation";
    const status = (error as Error & { statusCode?: number }).statusCode
      ?? (message.includes("Only") ? 403 : message.includes("not found") || message.includes("Topic not found") ? 404 : 400);
    return response.status(status).json({ error: message });
  }
});

app.post("/manager/ai-manager/inbox/:id/reply", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      ownerReply: z.string().trim().min(1).max(2000),
      closeTopic: z.boolean().optional(),
      actorName: z.string().trim().max(80).optional()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager inbox reply payload." });
  }
  try {
    const topic = await replyAiManagerInboxItem({
      actorEmail: parsed.data.actorEmail,
      itemId: String(request.params.id ?? ""),
      ownerReply: parsed.data.ownerReply,
      closeTopic: parsed.data.closeTopic,
      actorName: parsed.data.actorName
    });
    return response.json({ ok: true, topic, item: topic });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reply";
    const status = (error as Error & { statusCode?: number }).statusCode
      ?? (message.includes("Only") ? 403 : message.includes("not found") || message.includes("Topic not found") ? 404 : 400);
    return response.status(status).json({ error: message });
  }
});

app.post("/manager/ai-manager/inbox/:id/close", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      note: z.string().max(2000).optional()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager inbox close payload." });
  }
  try {
    const topic = await closeAiManagerInboxTopic({
      actorEmail: parsed.data.actorEmail,
      itemId: String(request.params.id ?? ""),
      note: parsed.data.note
    });
    return response.json({ ok: true, topic, item: topic });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to close topic";
    const status = (error as Error & { statusCode?: number }).statusCode
      ?? (message.includes("Only") ? 403 : message.includes("not found") || message.includes("Topic not found") ? 404 : 400);
    return response.status(status).json({ error: message });
  }
});

app.post("/manager/ai-manager/inbox/:id/reopen", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      note: z.string().max(2000).optional()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager inbox reopen payload." });
  }
  try {
    const topic = await reopenAiManagerInboxTopic({
      actorEmail: parsed.data.actorEmail,
      itemId: String(request.params.id ?? ""),
      note: parsed.data.note
    });
    return response.json({ ok: true, topic, item: topic });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reopen topic";
    const status = (error as Error & { statusCode?: number }).statusCode
      ?? (message.includes("Only") ? 403 : message.includes("not found") || message.includes("Topic not found") ? 404 : 400);
    return response.status(status).json({ error: message });
  }
});

app.post("/manager/ai-manager/inbox/:id/ack", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager inbox ack payload." });
  }
  try {
    const topic = await acknowledgeAiManagerInboxItem({
      actorEmail: parsed.data.actorEmail,
      itemId: String(request.params.id ?? "")
    });
    return response.json({ ok: true, topic, item: topic });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to acknowledge";
    const status = (error as Error & { statusCode?: number }).statusCode
      ?? (message.includes("Only") ? 403 : message.includes("not found") || message.includes("Topic not found") ? 404 : 400);
    return response.status(status).json({ error: message });
  }
});

app.post("/manager/ai-manager/inbox/mark-read", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      ids: z.array(z.string().min(1)).max(100).optional()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid AI Manager inbox mark-read payload." });
  }
  try {
    const result = await markAiManagerInboxRead({
      actorEmail: parsed.data.actorEmail,
      ids: parsed.data.ids
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to mark inbox read."
    });
  }
});

app.post("/resident/portal-ai-chat", async (request, response) => {
  const parsed = z
    .object({
      email: z.string().email(),
      language: z.enum(["en", "vi"]).optional(),
      history: z
        .array(z.object({ role: z.enum(["user", "model"]), text: z.string().max(12000) }))
        .min(1)
        .max(40)
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid resident chat payload" });
  }

  try {
    const result = await handleResidentPortalAiChat(
      parsed.data.email,
      parsed.data.history as ResidentPortalAiMessage[],
      { language: parsed.data.language }
    );
    return response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "AI assistant error";
    const lower = msg.toLowerCase();
    const status =
      lower.includes("only resident") || lower.includes("not allowed") || lower.includes("cozoro bee:")
        ? 403
        : lower.includes("not configured") || lower.includes("disabled")
          ? 503
          : 400;
    return response.status(status).json({ error: msg });
  }
});

app.post("/resident/vent-hammer-redeem", async (request, response) => {
  const parsed = z
    .object({
      email: z.string().email(),
      hits: z.number().int().min(0).max(55)
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid payload" });
  }

  const email = parsed.data.email.trim().toLowerCase();
  try {
    const login = await resolvePortalLogin(email);
    if (!login.allowed || login.source !== "client" || login.role !== "user") {
      return response.status(403).json({ error: "Only resident accounts can redeem vent-game coins." });
    }

    const prev = getVentHammerRedeemToday(email);
    if (prev) {
      return response.json({ ok: true, alreadyRedeemed: true, coinsCredited: prev.coins, hitsCounted: 0 });
    }

    const hitsCounted = Math.min(parsed.data.hits, 45);
    const coins = hitsCounted * 10;
    if (coins <= 0) {
      return response.json({ ok: true, coinsCredited: 0, hitsCounted: 0, alreadyRedeemed: false });
    }

    const { currentCoins } = await awardVentHammerGameCoinsToSheet({
      userEmail: email,
      rewardCoins: coins
    });
    markVentHammerRedeemedToday(email, coins);
    return response.json({
      ok: true,
      alreadyRedeemed: false,
      coinsCredited: coins,
      hitsCounted,
      currentCoins
    });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to award coins"
    });
  }
});

app.post("/resident/vent-hammer-feedback", async (request, response) => {
  const parsed = z
    .object({
      email: z.string().email(),
      satisfied: z.boolean(),
      language: z.enum(["en", "vi"]).optional()
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid payload" });
  }

  try {
    const login = await resolvePortalLogin(parsed.data.email.trim().toLowerCase());
    if (!login.allowed || login.source !== "client" || login.role !== "user") {
      return response.status(403).json({ error: "Forbidden" });
    }

    const dir = path.join(process.cwd(), "data", "vent-hammer-feedback");
    const file = path.join(dir, `${new Date().toISOString().slice(0, 10)}.jsonl`);
    const line =
      JSON.stringify({
        ts: new Date().toISOString(),
        email: parsed.data.email.trim().toLowerCase(),
        satisfied: parsed.data.satisfied,
        language: parsed.data.language ?? null
      }) + "\n";
    await mkdir(dir, { recursive: true });
    await appendFile(file, line, "utf8");
    return response.json({ ok: true });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to save feedback"
    });
  }
});

app.get("/cleaning/me", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid email query parameter is required" });
  }

  const refresh = request.query.refresh === "true";

  try {
    const overview = await getCleaningOverviewForUser(parsed.data.email, { forceRefresh: refresh });
    return response.json(overview);
  } catch (error) {
    return response.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Unable to load cleaning schedule"
    });
  }
});

app.post("/cleaning/availability", async (request, response) => {
  const parsed = cleaningAvailabilitySchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid cleaning availability payload" });
  }

  const userContext = await getUserCleaningContext(parsed.data.email);
  if (!userContext) {
    return response.status(404).json({ error: "Active user not found for cleaning availability" });
  }

  try {
    if (
      parsed.data.releaseAssigned != null ||
      parsed.data.confirmations != null ||
      parsed.data.declinedTaskIds != null
    ) {
      const result = await setCleaningAvailabilityWithDuties({
        email: parsed.data.email,
        dates: [parseCalendarDateInput(parsed.data.date)],
        type: parsed.data.type,
        note: parsed.data.note,
        releaseAssigned: parsed.data.releaseAssigned,
        confirmations: parsed.data.confirmations,
        declinedTaskIds: parsed.data.declinedTaskIds
      });
      return response.json(result);
    }

    const availability = await setCleaningAvailability({
      email: parsed.data.email,
      branchId: userContext.branchId,
      floor: userContext.floor,
      date: parseCalendarDateInput(parsed.data.date),
      type: parsed.data.type,
      note: parsed.data.note
    });

    return response.json(availability);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to save availability"
    });
  }
});

app.post("/cleaning/availability/bulk", async (request, response) => {
  const parsed = cleaningBulkAvailabilitySchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid bulk availability payload" });
  }

  try {
    const parsedDates = parsed.data.dates.map((d) => parseCalendarDateInput(d));
    if (
      parsed.data.releaseAssigned != null ||
      parsed.data.confirmations != null ||
      parsed.data.declinedTaskIds != null
    ) {
      const result = await setCleaningAvailabilityWithDuties({
        email: parsed.data.email,
        dates: parsedDates,
        type: parsed.data.type as CleaningAvailabilityType,
        note: parsed.data.note,
        releaseAssigned: parsed.data.releaseAssigned,
        confirmations: parsed.data.confirmations,
        declinedTaskIds: parsed.data.declinedTaskIds
      });
      return response.json(result);
    }

    const results = await setBulkCleaningAvailability({
      email: parsed.data.email,
      dates: parsedDates,
      type: parsed.data.type as CleaningAvailabilityType,
      note: parsed.data.note
    });
    return response.json({
      updated: Array.isArray(results) ? results.length : results.updated,
      ...(Array.isArray(results) ? {} : results)
    });
  } catch (error) {
    return response.status(400).json({ error: error instanceof Error ? error.message : "Unable to save availability" });
  }
});

app.get("/cleaning/opt-out", async (request, response) => {
  const email = String(request.query.email ?? "").trim();
  if (!email) {
    return response.status(400).json({ error: "Email is required" });
  }
  const month = String(request.query.month ?? "").trim() || undefined;
  try {
    const optOut = await getCleaningOptOutForEmail(email, month);
    return response.json({ optOut: optOut ? { month: optOut.month, paymentMethod: optOut.paymentMethod } : null });
  } catch {
    return response.status(500).json({ error: "Unable to check opt-out status" });
  }
});

const CLEANING_OPT_OUT_VND_AMOUNT = 100000;
const CLEANING_OPT_OUT_COINS_AMOUNT = 150000;

app.post("/cleaning/opt-out", async (request, response) => {
  const parsed = z.object({
    email: z.string().email(),
    paymentMethod: z.enum(["VND", "COINS"]),
    month: z.string().regex(/^\d{4}-\d{2}$/).optional()
  }).safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid opt-out payload" });
  }

  const { email, paymentMethod } = parsed.data;
  const normalizedEmail = email.trim().toLowerCase();
  const targetMonth = parsed.data.month ?? (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  })();

  try {
    const userContext = await getUserCleaningContext(normalizedEmail);
    if (!userContext) {
      return response.status(404).json({ error: "Active user not found." });
    }

    // Process payment before recording opt-out
    if (paymentMethod === "COINS") {
      const allClients = await getManagerClients();
      const client = allClients.find((c) => c.email.trim().toLowerCase() === normalizedEmail);
      if (!client) {
        return response.status(404).json({ error: "Client not found for coin deduction." });
      }
      await managerAdjustCoins({
        maHd: client.maHd,
        delta: -CLEANING_OPT_OUT_COINS_AMOUNT,
        reason: `Phí miễn vệ sinh tháng ${targetMonth}`,
        operator: "Cleaning system"
      });
    } else {
      // VND — create a fine
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);
      await createAutomaticFineForEmail({
        email: normalizedEmail,
        amount: CLEANING_OPT_OUT_VND_AMOUNT,
        content: `Phí miễn vệ sinh tháng ${targetMonth}`,
        description: "Cleaning opt-out fee",
        dueDate: dueDate.toISOString(),
        operator: "Cleaning system"
      });
    }

    await setCleaningOptOut({
      email: normalizedEmail,
      branchId: userContext.branchId,
      month: targetMonth,
      paymentMethod
    });

    return response.json({ ok: true, month: targetMonth, paymentMethod });
  } catch (error) {
    return response.status(400).json({ error: error instanceof Error ? error.message : "Unable to process opt-out" });
  }
});

app.delete("/cleaning/opt-out", async (request, response) => {
  const parsed = z.object({
    email: z.string().email(),
    month: z.string().regex(/^\d{4}-\d{2}$/).optional()
  }).safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid opt-out cancellation payload" });
  }

  const { email } = parsed.data;
  const targetMonth = parsed.data.month ?? (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  })();

  try {
    await cancelCleaningOptOut(email.trim().toLowerCase(), targetMonth);
    return response.json({ ok: true });
  } catch {
    return response.status(500).json({ error: "Unable to cancel opt-out" });
  }
});

app.post("/cleaning/generate", async (request, response) => {
  const parsed = generateCleaningSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid cleaning generation payload" });
  }

  try {
    const result = await generateCleaningSchedule(new Date(parsed.data.from), new Date(parsed.data.to));
    return response.json({
      imported: result.imported.length,
      created: result.created.length,
      tasks: [...result.imported, ...result.created]
    });
  } catch (error) {
    console.error(error);
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to generate cleaning schedule"
    });
  }
});

app.get("/admin/cleaning/tasks", async (request, response) => {
  const from = typeof request.query.from === "string" ? new Date(request.query.from) : undefined;
  const to = typeof request.query.to === "string" ? new Date(request.query.to) : undefined;
  const tasks = await getAdminCleaningTasks(from, to);
  return response.json({ tasks });
});

app.get("/admin/cleaning/calendars", async (request, response) => {
  const from = typeof request.query.from === "string" ? new Date(request.query.from) : undefined;
  const to = typeof request.query.to === "string" ? new Date(request.query.to) : undefined;
  const calendars = await getAdminCleaningCalendars(from, to);
  return response.json({ calendars });
});

app.get("/admin/cleaning/auto-scheduler-config", async (request, response) => {
  const parsed = cleaningAutoSchedulerConfigQuerySchema.safeParse({
    actorEmail: request.query.actorEmail
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid actor email is required" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can view cleaning auto-scheduler settings."
    );
    const config = await getCleaningAutoSchedulerConfig();
    return response.json(config);
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load cleaning auto-scheduler settings"
    });
  }
});

app.put("/admin/cleaning/auto-scheduler-config", async (request, response) => {
  const parsed = cleaningAutoSchedulerConfigUpdateSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid cleaning auto-scheduler config payload" });
  }

  try {
    const config = await updateCleaningAutoSchedulerConfig(parsed.data.actorEmail, {
      enabled: parsed.data.enabled,
      autoMissedCleaningFines: parsed.data.autoMissedCleaningFines,
      missedFineLookbackDays: parsed.data.missedFineLookbackDays,
      jobs: parsed.data.jobs
    });
    return response.json(config);
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to save cleaning auto-scheduler settings"
    });
  }
});

app.get("/admin/cleaning/review-queue", async (request, response) => {
  const parsed = adminCleaningReviewQueueQuerySchema.safeParse({
    actorEmail: request.query.actorEmail
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid actor email is required" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can view the cleaning review queue."
    );
    const queue = await getCleaningManagerReviewQueue();
    return response.json(queue);
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to load cleaning review queue"
    });
  }
});

app.get("/admin/cleaning/available-users", async (request, response) => {
  const parsed = adminCleaningAvailabilitySchema.safeParse({
    date: request.query.date,
    type: request.query.type,
    floor: request.query.floor,
    showAll: request.query.showAll,
    excludeEmails: request.query.excludeEmails
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid admin cleaning availability query" });
  }

  try {
    const users = await getAvailableUsersForAdminSlot({
      date: parseCalendarDateInput(parsed.data.date),
      type: parsed.data.type,
      floor: parsed.data.floor,
      showAll: parsed.data.showAll,
      excludeEmails: parsed.data.excludeEmails
    });
    return response.json({ users });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load available users"
    });
  }
});

app.post("/admin/cleaning/assign", async (request, response) => {
  const parsed = adminAssignCleaningSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid admin cleaning assignment payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can assign cleaning tasks."
    );
    const actorName = await getStaffName(parsed.data.actorEmail);
    const task = await adminAssignCleaningTask({
      email: parsed.data.email,
      date: parseCalendarDateInput(parsed.data.date),
      type: parsed.data.type,
      floor: parsed.data.floor,
      force: parsed.data.force,
      actorEmail: parsed.data.actorEmail,
      actorName,
      correction: parsed.data.correction
    });
    return response.json(task);
  } catch (error) {
    if (error instanceof Error && error.name === "CleaningAssignmentConflictError") {
      const conflicts =
        "conflicts" in error && Array.isArray((error as { conflicts?: unknown[] }).conflicts)
          ? (error as { conflicts: unknown[] }).conflicts
          : [];
      return response.status(409).json({
        error: error.message,
        conflicts
      });
    }
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to assign cleaning task"
    });
  }
});

app.post("/admin/cleaning/auto-assign", async (request, response) => {
  const parsed = adminBulkAutoAssignSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid admin bulk auto-assignment payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can bulk assign cleaning tasks."
    );
    const actorName = await getStaffName(parsed.data.actorEmail);
    const tasks = await adminAutoAssignCleaningSlots({
      dates: parsed.data.dates.map((value) => parseCalendarDateInput(value)),
      type: parsed.data.type,
      floor: parsed.data.floor,
      actorEmail: parsed.data.actorEmail,
      actorName
    });
    return response.json({ assigned: tasks.length, tasks });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to auto-assign cleaning tasks"
    });
  }
});

app.get("/admin/cleaning/correction-reasons", async (_request, response) => {
  try {
    const reasons = await listActiveCorrectionReasons();
    return response.json({ reasons });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load correction reasons"
    });
  }
});

app.post("/admin/cleaning/correction-reasons", async (request, response) => {
  const parsed = createCorrectionReasonSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid correction reason payload" });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can add correction reasons."
    );
    const reason = await createCustomCorrectionReason({
      labelVi: parsed.data.labelVi,
      labelEn: parsed.data.labelEn,
      createdBy: parsed.data.actorEmail
    });
    return response.json({ reason });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to create correction reason"
    });
  }
});

app.delete("/admin/cleaning/tasks/:id", async (request, response) => {
  const { id } = request.params;
  if (!id) {
    return response.status(400).json({ error: "Task ID is required" });
  }
  const parsed = adminRemoveCleaningSchema.safeParse(request.body ?? {});
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid remove cleaning task payload" });
  }
  try {
    let actorName: string | null = null;
    if (parsed.data.actorEmail) {
      await requirePortalRole(
        parsed.data.actorEmail,
        ["manager", "owner", "app_admin"],
        "Only managers can remove cleaning tasks."
      );
      actorName = await getStaffName(parsed.data.actorEmail);
    }
    const result = await adminRemoveCleaningTask(
      id,
      parsed.data.actorEmail,
      actorName,
      parsed.data.correction
    );
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to remove cleaning task"
    });
  }
});

app.post("/admin/cleaning/auto-schedule", async (_request, response) => {
  try {
    const result = await runAutoSchedule("manual");
    return response.json(result);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Auto-schedule failed"
    });
  }
});

app.post("/cleaning/tasks/:id/complete", async (request, response) => {
  const parsed = completeCleaningSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid cleaning completion payload" });
  }

  try {
    const task = await completeCleaningTask(
      request.params.id,
      parsed.data.email,
      parsed.data.note,
      parsed.data.photo,
      parsed.data.photos
    );
    return response.json(task);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to complete cleaning task"
    });
  }
});

app.post("/cleaning/tasks/:id/release", async (request, response) => {
  const parsed = releaseCleaningSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid cleaning release payload" });
  }

  try {
    const task = await releaseCleaningTask(request.params.id, parsed.data.email, {
      confirmationKey: parsed.data.confirmationKey
    });
    return response.json(task);
  } catch (error) {
    if (error instanceof CleaningReleaseConfirmationRequiredError) {
      return response.status(409).json({ error: error.message, code: "RELEASE_CONFIRMATION_REQUIRED", ...error.preview });
    }
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to release cleaning task"
    });
  }
});

// ── Cleaning Swap Requests ────────────────────────────────────────────────────

app.get("/cleaning/swap-candidates", async (request, response) => {
  const taskId = String(request.query.taskId ?? "").trim();
  const email = String(request.query.email ?? "").trim();
  if (!taskId || !email) {
    return response.status(400).json({ error: "taskId and email are required" });
  }
  try {
    const candidates = await getSwapCandidates(taskId, email);
    return response.json(candidates);
  } catch (error) {
    const code = error instanceof CleaningSwapError ? error.code : null;
    const status = code === "NOT_FOUND" ? 404 : code === "FORBIDDEN" ? 403 : 400;
    return response.status(status).json({ error: error instanceof Error ? error.message : "Unable to load swap candidates" });
  }
});

app.get("/cleaning/swap-requests", async (request, response) => {
  const email = String(request.query.email ?? "").trim();
  if (!email) {
    return response.status(400).json({ error: "email is required" });
  }
  try {
    const result = await getSwapRequestsForUser(email);
    return response.json(result);
  } catch (error) {
    return response.status(400).json({ error: error instanceof Error ? error.message : "Unable to load swap requests" });
  }
});

const swapCreateSchema = z.object({
  taskId: z.string().min(1),
  requesterEmail: z.string().email(),
  targetEmail: z.string().email(),
  offeredCoins: z.number().int().min(0)
});

app.post("/cleaning/swap-requests/create", async (request, response) => {
  const parsed = swapCreateSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid swap request payload" });
  }
  try {
    const swapRequest = await createSwapRequest(parsed.data);
    return response.json(swapRequest);
  } catch (error) {
    const code = error instanceof CleaningSwapError ? error.code : null;
    const status = code === "CONFLICT" ? 409 : code === "FORBIDDEN" ? 403 : code === "NOT_FOUND" ? 404 : 400;
    return response.status(status).json({ error: error instanceof Error ? error.message : "Unable to create swap request" });
  }
});

const swapActionSchema = z.object({ email: z.string().email() });

app.post("/cleaning/swap-requests/:id/accept", async (request, response) => {
  const parsed = swapActionSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "email required" });
  }
  try {
    const result = await acceptSwapRequest(request.params.id, parsed.data.email);
    return response.json(result);
  } catch (error) {
    const code = error instanceof CleaningSwapError ? error.code : null;
    const status = code === "NOT_FOUND" ? 404 : code === "FORBIDDEN" ? 403 : code === "CONFLICT" ? 409 : 400;
    return response.status(status).json({ error: error instanceof Error ? error.message : "Unable to accept swap request" });
  }
});

app.post("/cleaning/swap-requests/:id/decline", async (request, response) => {
  const parsed = swapActionSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "email required" });
  }
  try {
    const result = await declineSwapRequest(request.params.id, parsed.data.email);
    return response.json(result);
  } catch (error) {
    const code = error instanceof CleaningSwapError ? error.code : null;
    const status = code === "NOT_FOUND" ? 404 : code === "FORBIDDEN" ? 403 : 400;
    return response.status(status).json({ error: error instanceof Error ? error.message : "Unable to decline swap request" });
  }
});

app.post("/cleaning/swap-requests/:id/cancel", async (request, response) => {
  const parsed = swapActionSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "email required" });
  }
  try {
    const result = await cancelSwapRequest(request.params.id, parsed.data.email);
    return response.json(result);
  } catch (error) {
    const code = error instanceof CleaningSwapError ? error.code : null;
    const status = code === "NOT_FOUND" ? 404 : code === "FORBIDDEN" ? 403 : 400;
    return response.status(status).json({ error: error instanceof Error ? error.message : "Unable to cancel swap request" });
  }
});

// ─────────────────────────────────────────────────────────────────────────────

app.post("/cleaning/self-assign", async (request, response) => {
  const parsed = selfAssignCleaningSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid cleaning self-assignment payload" });
  }

  try {
    await assertResidentServiceBookingAllowed(parsed.data.email);
    const task = await selfAssignCleaningTask({
      email: parsed.data.email,
      date: parseCalendarDateInput(parsed.data.date),
      type: parsed.data.type
    });
    return response.json(task);
  } catch (error) {
    if (error instanceof Error && error.name === "CleaningSelfAssignConflictError") {
      const suggestions =
        "suggestions" in error && Array.isArray((error as { suggestions?: unknown[] }).suggestions)
          ? (error as { suggestions: unknown[] }).suggestions
          : [];
      return response.status(409).json({
        error: error.message,
        suggestions
      });
    }
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to self-assign cleaning task"
    });
  }
});

app.post("/cleaning/self-assign/check", async (request, response) => {
  const parsed = selfAssignCleaningSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid self-assignment payload" });
  }

  try {
    await assertResidentServiceBookingAllowed(parsed.data.email);
    const result = await checkSelfAssignCleaningTask({
      email: parsed.data.email,
      date: parseCalendarDateInput(parsed.data.date),
      type: parsed.data.type
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to check self-assignment"
    });
  }
});

app.post("/admin/cleaning/tasks/:id/audit", async (request, response) => {
  const parsed = auditCleaningSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid cleaning audit payload" });
  }

  try {
    const task = await auditCleaningTask({
      taskId: request.params.id,
      reviewer: parsed.data.reviewer,
      decision: parsed.data.decision,
      note: parsed.data.note,
      qualityRating: parsed.data.qualityRating
    });

    let emailSent = false;
    if (parsed.data.decision === CleaningAuditDecision.REJECT && parsed.data.createFine && parsed.data.fineAmount) {
      const fineContent = "Công việc vệ sinh không đạt tiêu chuẩn";
      const fineDescription = `Audit rejected by ${parsed.data.reviewer}. Task ID: ${task.id}. Scheduled: ${task.scheduledDate.toISOString().slice(0, 10)}.${parsed.data.note ? ` Note: ${parsed.data.note}` : ""}`;
      const fineCreated = await createCleaningAuditFineOnce({
        taskId: task.id,
        email: task.userEmail,
        amount: parsed.data.fineAmount,
        content: fineContent,
        description: fineDescription,
        location: task.branchId,
        operator: parsed.data.reviewer
      });
      if (fineCreated && parsed.data.sendEmail) {
        try {
          const client = await getActiveClientByEmail(task.userEmail);
          await sendFineTicketEmail({
            to: task.userEmail,
            clientName: client ? String(client["Họ và Tên"] ?? task.userEmail) : task.userEmail,
            amountVnd: parsed.data.fineAmount,
            content: fineContent,
            description: fineDescription,
            location: task.branchId,
            operator: parsed.data.reviewer
          });
          emailSent = true;
        } catch (emailErr) {
          console.error("[audit-fine] email send failed", emailErr);
        }
      }
    }

    return response.json({ ...task, emailSent });
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to audit cleaning task"
    });
  }
});

app.post("/admin/cleaning/overdue/run", async (request, response) => {
  const parsed = adminCleaningOverdueRunBodySchema.safeParse(request.body ?? {});

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid payload (actorEmail required)" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can run the overdue cleaning sweep."
    );
    const result = await runOverdueCleaningSweep("manual", {
      createMissedFines: parsed.data.createMissedFines === true
    });
    return response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to run overdue cleaning sweep";
    if (msg.includes("Only managers")) {
      return response.status(403).json({ error: msg });
    }
    console.error("[admin/cleaning/overdue/run]", error);
    return response.status(500).json({ error: msg });
  }
});

app.post("/admin/cleaning/tasks/:id/missed-fine", async (request, response) => {
  const parsed = adminCleaningMissedFineBodySchema.safeParse(request.body ?? {});

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid payload (actorEmail required)" });
  }

  const { id } = request.params;
  if (!id) {
    return response.status(400).json({ error: "Task ID is required" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can issue missed cleaning fines."
    );
    const result = await adminMarkMissedCleaningTaskFine(id, parsed.data.actorEmail, parsed.data.customAmount);
    let emailSent = false;
    if (parsed.data.sendEmail && result.fineAmount > 0) {
      try {
        const client = await getActiveClientByEmail(result.userEmail);
        await sendFineTicketEmail({
          to: result.userEmail,
          clientName: client ? String(client["Họ và Tên"] ?? result.userEmail) : result.userEmail,
          amountVnd: result.fineAmount,
          content: "Bỏ lỡ công việc vệ sinh / Missed cleaning task",
          description: `Bỏ lỡ: ${result.task.type} ngày ${new Date(result.task.scheduledDate).toLocaleDateString("vi-VN")}`,
          operator: parsed.data.actorEmail
        });
        emailSent = true;
      } catch (emailErr) {
        console.error("[missed-fine] email send failed", emailErr);
      }
    }
    return response.json({ ...result, emailSent });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to issue missed cleaning fine";
    if (message.includes("Only managers")) {
      return response.status(403).json({ error: message });
    }
    return response.status(400).json({ error: message });
  }
});

app.post("/admin/cleaning/tasks/:id/dismiss", async (request, response) => {
  const parsed = adminCleaningDismissBodySchema.safeParse(request.body ?? {});

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid payload (actorEmail required)" });
  }

  const { id } = request.params;
  if (!id) {
    return response.status(400).json({ error: "Task ID is required" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can dismiss overdue cleaning tasks."
    );
    const result = await adminDismissMissedCleaningTask(id, parsed.data.actorEmail);
    return response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to dismiss overdue cleaning task";
    if (message.includes("Only managers")) {
      return response.status(403).json({ error: message });
    }
    return response.status(400).json({ error: message });
  }
});

const adminCleaningBulkOverdueBodySchema = z.object({
  actorEmail: z.string().email(),
  taskIds: z.array(z.string()).min(1),
  action: z.enum(["fine", "dismiss"]),
  sendEmail: z.boolean().optional()
});

app.post("/admin/cleaning/overdue/bulk", async (request, response) => {
  const parsed = adminCleaningBulkOverdueBodySchema.safeParse(request.body ?? {});
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid payload" });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers can bulk-process overdue cleaning tasks."
    );
    const requestId = `bulk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const results: Array<{
      taskId: string;
      ok: boolean;
      outcome?: string;
      fineAmount?: number;
      error?: string;
    }> = [];
    let created = 0;
    let alreadyExists = 0;
    let skipped = 0;
    let failed = 0;

    for (const taskId of parsed.data.taskIds) {
      try {
        if (parsed.data.action === "fine") {
          const result = await adminMarkMissedCleaningTaskFine(taskId, parsed.data.actorEmail, undefined, {
            batchId: requestId
          });
          if (result.outcome === "created") created += 1;
          else if (result.outcome === "alreadyExists") alreadyExists += 1;
          else skipped += 1;

          if (parsed.data.sendEmail && result.fineAmount > 0 && result.outcome === "created") {
            try {
              const client = await getActiveClientByEmail(result.userEmail);
              await sendFineTicketEmail({
                to: result.userEmail,
                clientName: client ? String(client["Họ và Tên"] ?? result.userEmail) : result.userEmail,
                amountVnd: result.fineAmount,
                content: "Bỏ lỡ công việc vệ sinh / Missed cleaning task",
                description: `Bỏ lỡ: ${result.task.type} ngày ${new Date(result.task.scheduledDate).toLocaleDateString("vi-VN")}`,
                operator: parsed.data.actorEmail
              });
            } catch { /* email failure is non-fatal */ }
          }
          results.push({
            taskId,
            ok: true,
            outcome: result.outcome,
            fineAmount: result.fineAmount
          });
        } else {
          const result = await adminDismissMissedCleaningTask(taskId, parsed.data.actorEmail);
          results.push({
            taskId,
            ok: true,
            outcome: result.outcome === "alreadyDismissed" ? "alreadyDismissed" : "dismissed"
          });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        const outcome =
          message.includes("released or exempted") || message.includes("was not created")
            ? "skipped"
            : "failed";
        if (outcome === "skipped") skipped += 1;
        else failed += 1;
        results.push({ taskId, ok: false, outcome, error: message });
      }
    }

    console.log(
      `[cleaning-overdue-bulk] requestId=${requestId} action=${parsed.data.action}` +
        ` requested=${parsed.data.taskIds.length} created=${created} alreadyExists=${alreadyExists}` +
        ` skipped=${skipped} failed=${failed}`
    );

    return response.json({
      requestId,
      results,
      processed: results.filter((r) => r.ok).length,
      created,
      alreadyExists,
      skipped,
      failed
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to process bulk overdue tasks";
    return response.status(message.includes("Only managers") ? 403 : 400).json({ error: message });
  }
});

app.get("/clients/laundry-bookings", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const refresh = request.query.refresh === "true";
    const bookings = refresh
      ? await getLaundryBookingsForEmailWithOptions(parsed.data.email, { forceRefresh: true })
      : await getLaundryBookingsForEmail(parsed.data.email);
    return response.json({ email: parsed.data.email, bookings });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load Google Calendar bookings"
    });
  }
});

app.get("/laundry/machines", async (request, response) => {
  const parsed = laundryMachineQuerySchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const context = await getLaundryBookingContextForEmail(parsed.data.email);
    if (!context) {
      return response.status(404).json({ error: "No active client found for that email" });
    }

    return response.json({
      email: parsed.data.email,
      branchId: context.branchId,
      coins: context.client?.["Cozoro coins hiện có"] ?? "",
      machines: context.machines,
      allowance: context.allowance,
      timeZone: context.timeZone
    });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load laundry machines"
    });
  }
});

app.get("/laundry/availability", async (request, response) => {
  const parsed = laundryAvailabilityQuerySchema.safeParse({
    email: request.query.email,
    machineId: request.query.machineId
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email and machineId are required"
    });
  }

  try {
    const result = await getLaundryAvailabilityForMachine({
      email: parsed.data.email,
      machineId: parsed.data.machineId,
      days: 7,
      forceRefresh: request.query.refresh === "true"
    });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to load laundry availability"
    });
  }
});

app.get("/laundry/bookings", async (request, response) => {
  const parsed = clientLookupSchema.safeParse({
    email: request.query.email
  });

  if (!parsed.success) {
    return response.status(400).json({
      error: "A valid email query parameter is required"
    });
  }

  try {
    const refresh = request.query.refresh === "true";
    const bookings = refresh
      ? await getLaundryBookingsForEmailWithOptions(parsed.data.email, { forceRefresh: true })
      : await getLaundryBookingsForEmail(parsed.data.email);
    return response.json({ email: parsed.data.email, bookings });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load laundry bookings"
    });
  }
});

app.post("/laundry/bookings", async (request, response) => {
  const parsed = laundryBookingInputSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({
      error: "Invalid laundry booking payload"
    });
  }

  try {
    await assertResidentServiceBookingAllowed(parsed.data.email);
    // Block laundry booking if the user marked that date as unavailable (away)
    const bookingStart = new Date(parsed.data.start);
    if (!Number.isNaN(bookingStart.getTime())) {
      const unavailable = await prisma.cleaningAvailability.findFirst({
        where: {
          userEmail: parsed.data.email.trim().toLowerCase(),
          type: CleaningAvailabilityType.UNAVAILABLE,
          date: getLaundryAwayDateRange(bookingStart)
        }
      });
      if (unavailable) {
        return response.status(400).json({ error: "You have marked this date as away/unavailable. Remove the mark to book laundry on this day." });
      }
    }

    const booking = await createLaundryBooking(parsed.data);
    return response.status(201).json(booking);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create laundry booking";
    const statusCode =
      message === "Selected time is no longer available" ||
      message === "Bookings are only available for the next 7 days"
        ? 409
        : 400;
    return response.status(statusCode).json({ error: message });
  }
});

app.post("/laundry/bookings/:id/cancel", async (request, response) => {
  const eventId = request.params.id;
  const { email, calendarId } = request.body;

  if (!email || !calendarId) {
    return response.status(400).json({ error: "Email and calendarId are required in the request body." });
  }

  try {
    const result = await cancelLaundryBooking({ email, calendarId, eventId });
    return response.json(result);
  } catch (error) {
    return response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to cancel laundry booking"
    });
  }
});

app.get("/admin/laundry-calendars", async (_request, response) => {
  try {
    const calendars = await listLaundryCalendarsWithEvents();
    return response.json({ calendars });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load Google Calendar laundry data"
    });
  }
});

app.post("/clients/:maHd/sheet-update", async (request, response) => {
  const maHd = request.params.maHd;
  const parsed = clientUpdateSchema.safeParse(request.body);

  if (!maHd) {
    return response.status(400).json({ error: "MÃ HD is required" });
  }

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid client update payload" });
  }

  try {
    const actor = await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers, owners, or the app admin can update client data."
    );
    const sensitiveFields = Object.keys(parsed.data.values).filter((field) => isSensitiveClientField(field));

    if (actor.role === "manager" && sensitiveFields.length > 0) {
      return response.status(403).json({
        error: "Managers cannot view or edit sensitive identity or birthday fields."
      });
    }

      const normalizedValues = Object.fromEntries(
        Object.entries(parsed.data.values).map(([key, value]) => [key, value == null ? "" : String(value)])
      );
      const cache = await runWithWriteGuard({
        key: createWriteGuardKey("/clients/:maHd/sheet-update", {
          actorEmail: parsed.data.actorEmail,
          maHd,
          values: normalizedValues
        }),
        duplicateMessage: "The same sheet update was just submitted. Please wait a few seconds.",
        action: () => updateClientColumns(maHd, normalizedValues)
      });
      return response.json(cache);
    } catch (error) {
      return response.status((error as Error & { statusCode?: number }).statusCode ?? 500).json({
        error: error instanceof Error ? error.message : "Unable to update the Google Sheet"
      });
    }
  });

app.get("/resources", async (request, response) => {
  const branchId = request.query.branchId;

  if (typeof branchId !== "string" || !branchId) {
    return response.status(400).json({ error: "branchId is required" });
  }

  const resources = await prisma.resource.findMany({
    where: {
      branchId,
      active: true
    },
    orderBy: [{ type: "asc" }, { label: "asc" }]
  });

  return response.json(resources);
});

app.get("/bookings", async (request, response) => {
  const resourceId = typeof request.query.resourceId === "string" ? request.query.resourceId : undefined;
  const from = typeof request.query.from === "string" ? new Date(request.query.from) : undefined;
  const to = typeof request.query.to === "string" ? new Date(request.query.to) : undefined;
  const userId = typeof request.query.userId === "string" ? request.query.userId : undefined;

  const invalidFrom = from && Number.isNaN(from.getTime());
  const invalidTo = to && Number.isNaN(to.getTime());

  if (invalidFrom || invalidTo) {
    return response.status(400).json({ error: "from and to must be valid ISO date strings" });
  }

  const bookings = await prisma.booking.findMany({
    where: {
      ...(resourceId ? { resourceId } : {}),
      ...(userId ? { userId } : {}),
      ...(from || to
        ? {
            startAt: {
              ...(to ? { lt: to } : {})
            },
            endAt: {
              ...(from ? { gt: from } : {})
            }
          }
        : {})
    },
    include: {
      resource: true
    },
    orderBy: {
      startAt: "asc"
    }
  });

  return response.json(bookings);
});

app.get("/users/:userId/balance", async (request, response) => {
  const balance = await getUserBalance(request.params.userId, prisma);
  return response.json({ userId: request.params.userId, balance });
});

app.post("/bookings", async (request, response) => {
  const parsed = bookingInputSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({
      error: "Invalid booking payload",
      issues: parsed.error.flatten()
    });
  }

  const { userId, resourceId, startAt: startAtInput, endAt: endAtInput } = parsed.data;
  const startAt = new Date(startAtInput);
  const endAt = new Date(endAtInput);

  try {
    await assertResidentServiceBookingAllowed(userId);
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Service booking is unavailable after check-out."
    });
  }

  const resource = await prisma.resource.findUnique({
    where: { id: resourceId }
  });

  if (!resource || !resource.active) {
    return response.status(404).json({ error: "Resource not found" });
  }

  const priceCoins = computePriceCoins(resource.type, startAt, endAt);

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const overlappingBooking = await tx.booking.findFirst({
        where: {
          resourceId,
          status: BookingStatus.CONFIRMED,
          startAt: { lt: endAt },
          endAt: { gt: startAt }
        }
      });

      if (overlappingBooking) {
        throw new Error("OVERLAPPING_BOOKING");
      }

      const balance = await getUserBalance(userId, tx);

      if (balance < priceCoins) {
        throw new Error("INSUFFICIENT_COINS");
      }

      const createdBooking = await tx.booking.create({
        data: {
          userId,
          resourceId,
          startAt,
          endAt,
          priceCoins
        },
        include: {
          resource: true
        }
      });

      await tx.coinLedger.create({
        data: {
          userId,
          delta: -priceCoins,
          reason: CoinReason.BOOKING_CHARGE,
          refType: "booking",
          refId: createdBooking.id
        }
      });

      return createdBooking;
    });
    await logAction({
      actorEmail: userId,
      actorRole: "resident",
      action: "booking.create",
      entityType: "Booking",
      entityId: booking.id,
      entityLabel: booking.resourceId,
      details: `startAt=${booking.startAt.toISOString()}; endAt=${booking.endAt.toISOString()}; priceCoins=${booking.priceCoins}`
    });

    return response.status(201).json(booking);
  } catch (error) {
    if (error instanceof Error && error.message === "OVERLAPPING_BOOKING") {
      return response.status(409).json({ error: "Selected slot overlaps an existing booking" });
    }

    if (error instanceof Error && error.message === "INSUFFICIENT_COINS") {
      return response.status(400).json({ error: "Insufficient coins" });
    }

    console.error(error);
    return response.status(500).json({ error: "Unable to create booking" });
  }
});

app.post("/bookings/:id/cancel", async (request, response) => {
  const booking = await prisma.booking.findUnique({
    where: { id: request.params.id }
  });

  if (!booking) {
    return response.status(404).json({ error: "Booking not found" });
  }

  if (booking.status === BookingStatus.CANCELLED) {
    return response.json(booking);
  }

  const updatedBooking = await prisma.$transaction(async (tx) => {
    const cancelled = await tx.booking.update({
      where: { id: booking.id },
      data: {
        status: BookingStatus.CANCELLED
      },
      include: {
        resource: true
      }
    });

    await tx.coinLedger.create({
      data: {
        userId: booking.userId,
        delta: booking.priceCoins,
        reason: CoinReason.REFUND,
        refType: "booking",
        refId: booking.id
      }
    });

    return cancelled;
  });
  await logAction({
    actorEmail: booking.userId,
    actorRole: "resident",
    action: "booking.cancel",
    entityType: "Booking",
    entityId: booking.id,
    entityLabel: booking.resourceId,
    details: `refundedCoins=${booking.priceCoins}`
  });

  return response.json(updatedBooking);
});

// Maintenance Endpoints
app.post("/client/maintenance/report", async (req, res) => {
  const { email, name, branch, location, issue, machineDevice } = req.body;
  if (!email || !location || !issue) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const result = await reportMaintenanceTicket({
      residentEmail: email,
      residentName: name || email,
      branch: branch || "D7",
      location,
      issue,
      machineDevice
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Reporting failed" });
  }
});

app.get("/client/maintenance/tickets", async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    const cache = (await readCachedMaintenance()) || (await syncMaintenanceFromSheet());
    const tickets = cache.tickets.filter(t => t.residentEmail === String(email).trim().toLowerCase());
    res.json({ tickets });
  } catch (error) {
    res.status(500).json({ error: "Failed to load tickets" });
  }
});

app.get("/staff/maintenance/tickets", async (req, res) => {
  try {
    const cache = (await readCachedMaintenance()) || (await syncMaintenanceFromSheet());
    let tickets = cache.tickets;

    const { status, branch } = req.query;
    if (status) {
      tickets = tickets.filter(t => t.status === String(status).toUpperCase());
    }
    if (branch) {
      tickets = tickets.filter(t => t.branch === String(branch));
    }

    res.json({ tickets });
  } catch (error) {
    res.status(500).json({ error: "Failed to load tickets" });
  }
});

app.post("/staff/maintenance/update", async (req, res) => {
  const { ticketId, status, mechanicEmail, solvedAt, repairTimeMinutes } = req.body;
  if (!ticketId || !status) {
    return res.status(400).json({ error: "ticketId and status are required" });
  }

  try {
    const values: Record<string, string> = {
      [MAINTENANCE_STATUS_COLUMN]: String(status).toUpperCase()
    };
    if (mechanicEmail) values[MAINTENANCE_MECHANIC_EMAIL_COLUMN] = mechanicEmail;
    if (solvedAt) values[MAINTENANCE_SOLVED_AT_COLUMN] = solvedAt;
    if (repairTimeMinutes !== undefined) values[MAINTENANCE_REPAIR_TIME_COLUMN] = String(repairTimeMinutes);

    const result = await updateMaintenanceTicket(ticketId, values);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Update failed" });
  }
});

app.post("/client/maintenance/feedback", async (req, res) => {
  const { ticketId, satisfaction, feedback } = req.body;
  if (!ticketId || !satisfaction) {
    return res.status(400).json({ error: "ticketId and satisfaction are required" });
  }

  try {
    const result = await updateMaintenanceTicket(ticketId, {
      [MAINTENANCE_SATISFACTION_COLUMN]: String(satisfaction).toUpperCase(),
      [MAINTENANCE_FEEDBACK_COLUMN]: feedback || ""
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Feedback failed" });
  }
});

app.post("/calculate-rent", async (req, res) => {
  const { email, targetMonth, managerDiscountVnd, shortTermSurchargeRate, parkingFeeVnd, gateParkingFeeVnd } = req.body;
  if (!email || !targetMonth) {
    return res.status(400).json({ error: "email and targetMonth are required" });
  }

  try {
    const cache = (await readCachedClients()) ?? (await syncClientsFromSheet());
    const client = cache.rows.find((r) => r["Địa chỉ email"] === email);
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }

    const { breakdown } = await calculateRentBreakdownForBillingMonth(client, targetMonth, {
      managerDiscountVnd: Number(managerDiscountVnd) || 0,
      shortTermSurchargeRate:
        typeof shortTermSurchargeRate === "number" && Number.isFinite(shortTermSurchargeRate)
          ? shortTermSurchargeRate
          : undefined,
      parkingFeeVnd:
        typeof parkingFeeVnd === "number" && Number.isFinite(parkingFeeVnd)
          ? parkingFeeVnd
          : undefined,
      gateParkingFeeVnd:
        typeof gateParkingFeeVnd === "number" && Number.isFinite(gateParkingFeeVnd)
          ? gateParkingFeeVnd
          : undefined
    });
    res.json(breakdown);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Calculation failed" });
  }
});

app.post("/pay-rent", async (req, res) => {
  const {
    email,
    targetMonth,
    managerDiscountVnd,
    shortTermSurchargeRate,
    parkingFeeVnd,
    gateParkingFeeVnd,
    coinUsage,
    payerName,
    receiverName,
    recipientEmail,
    branch,
    memberTier,
    currentCoins,
    discountAmount,
    discountCondition
  } = req.body;
  if (!email || !targetMonth || !payerName) {
    return res.status(400).json({ error: "email, targetMonth, and payerName are required" });
  }

  try {
    const cache = (await readCachedClients()) ?? (await syncClientsFromSheet());
    const client = cache.rows.find((r) => r["Địa chỉ email"] === email);
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }

    const emailKey = String(email).trim().toLowerCase();
    const { breakdown, record: rentPrefRow } = await calculateRentBreakdownForBillingMonth(client, targetMonth, {
      managerDiscountVnd: Number(managerDiscountVnd) || 0,
      shortTermSurchargeRate:
        typeof shortTermSurchargeRate === "number" && Number.isFinite(shortTermSurchargeRate)
          ? shortTermSurchargeRate
          : undefined,
      parkingFeeVnd:
        typeof parkingFeeVnd === "number" && Number.isFinite(parkingFeeVnd)
          ? parkingFeeVnd
          : undefined,
      gateParkingFeeVnd:
        typeof gateParkingFeeVnd === "number" && Number.isFinite(gateParkingFeeVnd)
          ? gateParkingFeeVnd
          : undefined
    });

    const maHd = client["MÃ HD"] || client["MÃ HD".normalize("NFC")] || "";
    const resolvedDiscountAmount =
      typeof discountAmount === "number" && Number.isFinite(discountAmount)
        ? discountAmount
        : breakdown.professionalDiscountVnd + breakdown.planDiscountVnd + (Number(managerDiscountVnd) || 0);
    // Receipt coin credit must mirror an already-committed redemption only.
    // "applyCoinsTowardRent" is just a preference; coins are deducted only by
    // POST /rent-paid-status/redeem-coins-for-bill.
    const committedCoinUsageRaw = Number(rentPrefRow?.rentCoinRedeemCoins ?? 0);
    const committedCoinValueRaw = Number(rentPrefRow?.rentCoinRedeemValueVnd ?? 0);
    const hasCommittedCoinRedemption =
      Number.isFinite(committedCoinUsageRaw) &&
      committedCoinUsageRaw > 0 &&
      Number.isFinite(committedCoinValueRaw) &&
      committedCoinValueRaw > 0;
    const rawResolvedCoinUsage = hasCommittedCoinRedemption
      ? Math.trunc(committedCoinUsageRaw)
      : 0;

    // Clamp overridden coin usage within (a) the 10% cap and (b) the sheet balance snapshot.
    const coinRateVndPerCoin = breakdown.coinRateVndPerCoin ?? 0;
    const maxCoinsByCredit =
      coinRateVndPerCoin > 0 ? Math.floor((breakdown.maxCoinUsageVnd ?? 0) / coinRateVndPerCoin) : 0;
    const maxCoinsByBalance = Number.isFinite(breakdown.currentCoinsBalance)
      ? Math.trunc(breakdown.currentCoinsBalance)
      : 0;
    const maxCoinsAllowed = Math.max(0, Math.min(maxCoinsByCredit, maxCoinsByBalance));

    const resolvedCoinUsage = Math.max(0, Math.min(rawResolvedCoinUsage, maxCoinsAllowed));
    const resolvedCoinValue = hasCommittedCoinRedemption
      ? Math.max(0, Math.trunc(committedCoinValueRaw))
      : 0;

    // Final payment amount must reflect the resolved coin credit (not the engine's recommended usage).
    const resolvedFinalTotalVnd = Math.max(0, breakdown.totalBeforeCoinsVnd - resolvedCoinValue);

    // Record to BIEN NHAN sheet using the manager-compatible column mapping
    await managerCreatePaymentReceipt({
      maHd,
      amount: resolvedFinalTotalVnd,
      purpose: `Rent Payment - ${targetMonth}`,
      details: [
        `Base rent: ${breakdown.baseRent.toLocaleString("vi-VN")} VND`,
        `Surcharge: ${breakdown.tenureSurchargeVnd.toLocaleString("vi-VN")} VND`,
        `Monthly adjustment: ${breakdown.monthlyAdjustmentVnd.toLocaleString("vi-VN")} VND`,
        `Parking: ${breakdown.parkingFeeVnd.toLocaleString("vi-VN")} VND`,
        `Gate parking: ${breakdown.gateParkingFeeVnd.toLocaleString("vi-VN")} VND`,
        `Laundry: ${breakdown.laundryFeeVnd.toLocaleString("vi-VN")} VND`,
        `Fines: ${breakdown.finesVnd.toLocaleString("vi-VN")} VND`,
        `Coins used: ${resolvedCoinUsage}`,
        `Coin value: ${resolvedCoinValue.toLocaleString("vi-VN")} VND`
      ].join(" | "),
      payer: payerName,
      receiver: receiverName || "Cozoro System",
      branch: branch || client["Chi nhánh Cozoro dorm"] || "",
      recipientEmail: recipientEmail || "",
      memberTier: memberTier || client["Cozoro Member"] || "",
      currentCoins: currentCoins != null ? String(currentCoins) : "",
      discountAmount: resolvedDiscountAmount,
      discountCondition:
        discountCondition ||
        `Rent payment ${targetMonth}; surcharge ${Math.round(breakdown.tenureSurchargeRate * 100)}%; manager discount ${Number(managerDiscountVnd) || 0}`,
      allowZeroAmount: true,
      planKind: "monthly"
    });

    // Send Gmail Receipt
    const subject = `[Cozoro Home] Biên nhận thanh toán tháng ${targetMonth}`;
    const body = `
Xin chào ${client["Tên"]},

Cozoro Home đã nhận được thanh toán của bạn cho tháng ${targetMonth}.

Chi tiết biên nhận:
- Email: ${email}
- Số tiền: ${resolvedFinalTotalVnd.toLocaleString("vi-VN")} VND
- Hình thức: Thanh toán qua Manager Portal
- Người nộp: ${payerName}
- Ngày: ${new Date().toLocaleDateString("vi-VN")}

Cảm ơn bạn đã đồng hành cùng Cozoro Home!
    `.trim();

    await sendGmailReceipt({
      to: email,
      subject,
      body
    });

    const rentSubtotalVnd = Math.max(
      0,
      breakdown.totalBeforeCoinsVnd -
        breakdown.parkingFeeVnd -
        breakdown.gateParkingFeeVnd -
        breakdown.laundryFeeVnd -
        breakdown.finesVnd
    );
    await prisma.monthlyRentStatus.upsert({
      where: { email_month: { email: emailKey, month: targetMonth } },
      create: {
        email: emailKey,
        month: targetMonth,
        isPaid: true,
        updatedBy: String(recipientEmail || "").trim() || "pay-rent",
        paidRecordedAt: new Date(),
        snapshotRentSubtotalVnd: rentSubtotalVnd,
        snapshotParkingVnd: breakdown.parkingFeeVnd,
        snapshotGateParkingVnd: breakdown.gateParkingFeeVnd,
        snapshotLaundryVnd: breakdown.laundryFeeVnd,
        snapshotFinesVnd: breakdown.finesVnd,
        snapshotFinalTotalVnd: resolvedFinalTotalVnd,
        snapshotCoinValueVnd: resolvedCoinValue
      },
      update: {
        isPaid: true,
        updatedBy: String(recipientEmail || "").trim() || "pay-rent",
        paidRecordedAt: new Date(),
        snapshotRentSubtotalVnd: rentSubtotalVnd,
        snapshotParkingVnd: breakdown.parkingFeeVnd,
        snapshotGateParkingVnd: breakdown.gateParkingFeeVnd,
        snapshotLaundryVnd: breakdown.laundryFeeVnd,
        snapshotFinesVnd: breakdown.finesVnd,
        snapshotFinalTotalVnd: resolvedFinalTotalVnd,
        snapshotCoinValueVnd: resolvedCoinValue
      }
    });

    await markGateParkingTicketsPaidForBilling(targetMonth, emailKey);
    await logAction({
      actorEmail: recipientEmail || emailKey,
      actorName: payerName || recipientEmail || emailKey,
      actorRole: "manager",
      action: "rent.payment.record",
      entityType: "MonthlyRentStatus",
      entityId: `${emailKey}|${targetMonth}`,
      entityLabel: emailKey,
      details: `paid=true; gateParkingUpdated=true`
    });

    res.json({ success: true, message: "Payment recorded and receipt sent" });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Payment failed" });
  }
});

// ── Push Notification Routes ──────────────────────────────────────────────────

app.get("/push/vapid-public-key", (_req, res) => {
  res.json({ publicKey: VAPID_PUBLIC_KEY });
});

app.post("/push/subscribe", async (req, res) => {
  const { email, subscription } = req.body as {
    email: string;
    subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
  };
  if (!email || !subscription?.endpoint) {
    return res.status(400).json({ error: "Missing email or subscription" });
  }
  try {
    await savePushSubscription(email, subscription);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: "Failed to save subscription" });
  }
});

app.post("/push/unsubscribe", async (req, res) => {
  const { endpoint } = req.body as { endpoint: string };
  if (!endpoint) return res.status(400).json({ error: "Missing endpoint" });
  try {
    await deletePushSubscription(endpoint);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: "Failed to remove subscription" });
  }
});

async function syncRentPaidColumnToSheetFromAppTruth(input: {
  email: string;
  month: string;
  isPaid: boolean;
}) {
  // Sheet column "Đã đóng phí tháng" is a single current-state cell, so only sync for current month.
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  if (input.month !== currentMonth) {
    return;
  }

  const client = await getActiveClientByEmail(input.email);
  if (!client) {
    throw new Error("Active client not found for sheet sync.");
  }

  const maHd = String(client[CONTRACT_CODE_COLUMN] ?? "").trim();
  if (!maHd) {
    throw new Error("Missing contract code for sheet sync.");
  }

  await updateClientColumns(maHd, {
    ["Đã đóng phí tháng"]: input.isPaid ? "TRUE" : "FALSE"
  });
}

// GET /manager/rent-paid-status — manager reads monthly rent paid flag for a client
app.get("/manager/rent-paid-status", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  const email = String(req.query.email ?? "").trim().toLowerCase();
  const month = String(req.query.month ?? "").trim();

  if (!actorEmail || !email || !month || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: "actorEmail, email, and month (YYYY-MM) are required" });
  }
  if (!(await isPrivilegedSupportOperator(actorEmail))) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const record = await prisma.monthlyRentStatus.findUnique({
    where: { email_month: { email, month } }
  });
  const componentUnpaid = await getRentComponentUnpaid(email, month);
  const clientRow = await getActiveClientByEmail(email);
  const nextPayment = await resolveAccountNextPaymentDate({
    email,
    clientPackageExpiry: clientRow?.["Ngày hết hạn gói đã thanh toán"] ?? null
  });
  return res.json({
    email,
    month,
    isPaid: record?.isPaid ?? false,
    updatedAt: record?.updatedAt ?? null,
    updatedBy: record?.updatedBy ?? "",
    paidRecordedAt: record?.paidRecordedAt ?? null,
    snapshotRentSubtotalVnd: record?.snapshotRentSubtotalVnd ?? null,
    snapshotParkingVnd: record?.snapshotParkingVnd ?? null,
    snapshotGateParkingVnd: record?.snapshotGateParkingVnd ?? null,
    snapshotLaundryVnd: record?.snapshotLaundryVnd ?? null,
    snapshotFinesVnd: record?.snapshotFinesVnd ?? null,
    snapshotFinalTotalVnd: record?.snapshotFinalTotalVnd ?? null,
    snapshotCoinValueVnd: record?.snapshotCoinValueVnd ?? null,
    componentUnpaid,
    hasUnpaidComponents: hasAnyUnpaidComponent(componentUnpaid),
    applyCoinsTowardRent: record?.applyCoinsTowardRent ?? false,
    rentCoinRedeemCoins: record?.rentCoinRedeemCoins ?? null,
    rentCoinRedeemValueVnd: record?.rentCoinRedeemValueVnd ?? null,
    rentCoinRedeemAt: record?.rentCoinRedeemAt?.toISOString() ?? null,
    nextPaymentDate: nextPayment.nextPaymentDate,
    nextPaymentDateSource: nextPayment.source
  });
});

app.post("/manager/account-next-payment", async (req, res) => {
  const parsed = managerAccountNextPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "actorEmail, email, and nextPaymentDate are required" });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only Cozoro team members can edit next payment date."
    );
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/account-next-payment", {
        email: parsed.data.email,
        nextPaymentDate: parsed.data.nextPaymentDate
      }),
      duplicateMessage: "The same next payment date update was just submitted. Please wait a few seconds.",
      action: () =>
        setAccountNextPaymentForEmail({
          email: parsed.data.email,
          nextPaymentDateDdMmYyyy: parsed.data.nextPaymentDate,
          planKind: parsed.data.planKind ?? null,
          sourceContractCode: parsed.data.maHd ?? null,
          updatedBy: parsed.data.actorEmail,
          syncClientSheet: true
        })
    });
    return res.json(result);
  } catch (error) {
    return res.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to update next payment date"
    });
  }
});

app.get("/manager/rent-breakdown-overrides", async (req, res) => {
  const parsed = managerRentBreakdownOverrideGetSchema.safeParse({
    actorEmail: req.query.actorEmail,
    email: req.query.email,
    month: req.query.month
  });
  if (!parsed.success) {
    return res.status(400).json({ error: "actorEmail, email, and month (YYYY-MM) are required." });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["owner", "app_admin"], "Only owners can review rent overrides.");
    const entry = await getMonthlyRentBreakdownOverride(parsed.data.email, parsed.data.month);
    return res.json({ override: entry ?? null });
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

app.post("/manager/rent-breakdown-overrides", async (req, res) => {
  const parsed = managerRentBreakdownOverrideUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "actorEmail, email, month and overrides payload are required." });
  }
  try {
    const actor = await requirePortalRole(parsed.data.actorEmail, ["owner", "app_admin"], "Only owners can edit rent overrides.");
    if (parsed.data.clear === true) {
      await clearMonthlyRentBreakdownOverride(parsed.data.email, parsed.data.month);
      return res.json({ ok: true, cleared: true });
    }
    const sanitized = sanitizeMonthlyRentBreakdownOverrides(parsed.data.overrides ?? {});
    const saved = await upsertMonthlyRentBreakdownOverride({
      email: parsed.data.email,
      month: parsed.data.month,
      overrides: sanitized,
      updatedBy: actor.email
    });
    return res.json({ ok: true, override: saved });
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// POST /manager/rent-paid-status — manager toggles monthly rent paid flag
app.post("/manager/rent-paid-status", async (req, res) => {
  const actorEmail = String(req.body.actorEmail ?? "").trim();
  const email = String(req.body.email ?? "").trim().toLowerCase();
  const month = String(req.body.month ?? "").trim();
  const isPaid = req.body.isPaid;
  const rawComponentUnpaid = req.body.componentUnpaid as Partial<RentComponentUnpaid> | undefined;

  if (!actorEmail || !email || !month || typeof isPaid !== "boolean" || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: "actorEmail, email, month (YYYY-MM), and isPaid (boolean) are required" });
  }
  if (!(await isPrivilegedSupportOperator(actorEmail))) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const record = await prisma.monthlyRentStatus.upsert({
    where: { email_month: { email, month } },
    create: { email, month, isPaid, updatedBy: actorEmail },
    update: { isPaid, updatedBy: actorEmail }
  });
  let componentUnpaid = await getRentComponentUnpaid(email, month);
  if (rawComponentUnpaid && typeof rawComponentUnpaid === "object") {
    componentUnpaid = await upsertRentComponentUnpaid(email, month, rawComponentUnpaid);
  } else if (isPaid) {
    await clearRentComponentUnpaid(email, month);
    componentUnpaid = await getRentComponentUnpaid(email, month);
  }
  await logAction({
    actorEmail,
    actorRole: "manager",
    action: "rent.status.set",
    entityType: "MonthlyRentStatus",
    entityId: `${email}|${month}`,
    entityLabel: email,
    details: `isPaid=${isPaid}; hasUnpaidComponents=${hasAnyUnpaidComponent(componentUnpaid)}`
  });
  try {
    await syncRentPaidColumnToSheetFromAppTruth({ email, month, isPaid });
  } catch (error) {
    return res.status(500).json({
      error:
        error instanceof Error
          ? `Rent status saved in app, but failed to sync Google Sheet column "Đã đóng phí tháng": ${error.message}`
          : "Rent status saved in app, but failed to sync Google Sheet column \"Đã đóng phí tháng\"."
    });
  }
  return res.json({
    email: record.email,
    month: record.month,
    isPaid: record.isPaid,
    componentUnpaid,
    hasUnpaidComponents: hasAnyUnpaidComponent(componentUnpaid)
  });
});

// GET /manager/prepaid-package-billing — engine estimate + saved draft for a prepaid resident
app.get("/manager/prepaid-package-billing", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  const clientEmail = String(req.query.clientEmail ?? "").trim().toLowerCase();
  const billingMonth = String(req.query.billingMonth ?? "").trim();
  if (!actorEmail || !clientEmail || !billingMonth || !/^\d{4}-\d{2}$/.test(billingMonth)) {
    return res.status(400).json({ error: "actorEmail, clientEmail, and billingMonth (YYYY-MM) are required" });
  }
  try {
    const cache = await readCachedClients();
    const row = cache?.rows.find((r) => (r["Địa chỉ email"] ?? "").trim().toLowerCase() === clientEmail);
    if (!row) {
      return res.status(404).json({ error: "Client not found in cache" });
    }
    const result = await managerGetPrepaidPackageBilling({
      actorEmail,
      clientEmail,
      billingMonth,
      clientRow: row
    });
    if ("error" in result && result.error) {
      return res.status(400).json({ error: result.error });
    }
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to load prepaid billing" });
  }
});

// POST /manager/prepaid-package-billing — save draft (recalculates engine snapshot; clears confirmed until re-confirmed)
app.post("/manager/prepaid-package-billing", async (req, res) => {
  const actorEmail = String(req.body.actorEmail ?? "").trim();
  const clientEmail = String(req.body.clientEmail ?? "").trim().toLowerCase();
  const billingMonth = String(req.body.billingMonth ?? "").trim();
  const managerPackageTotalVnd = Number(req.body.managerPackageTotalVnd);
  const managerNote = req.body.managerNote == null ? "" : String(req.body.managerNote);
  if (!actorEmail || !clientEmail || !billingMonth || !/^\d{4}-\d{2}$/.test(billingMonth)) {
    return res.status(400).json({ error: "actorEmail, clientEmail, and billingMonth (YYYY-MM) are required" });
  }
  if (!Number.isFinite(managerPackageTotalVnd)) {
    return res.status(400).json({ error: "managerPackageTotalVnd is required" });
  }
  try {
    const cache = await readCachedClients();
    const row = cache?.rows.find((r) => (r["Địa chỉ email"] ?? "").trim().toLowerCase() === clientEmail);
    if (!row) {
      return res.status(404).json({ error: "Client not found in cache" });
    }
    const body = req.body as Record<string, unknown>;
    const clearBreakdownOverrides = body.clearBreakdownOverrides === true;
    const breakdownOverrides =
      body.breakdownOverrides !== undefined ? body.breakdownOverrides : undefined;

    const result = await managerUpsertPrepaidPackageBilling({
      actorEmail,
      clientEmail,
      billingMonth,
      clientRow: row,
      managerPackageTotalVnd,
      managerNote,
      ...(clearBreakdownOverrides ? { clearBreakdownOverrides: true } : {}),
      ...(breakdownOverrides !== undefined ? { breakdownOverrides } : {})
    });
    if ("error" in result && result.error) {
      return res.status(400).json({ error: result.error });
    }
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to save prepaid billing" });
  }
});

// POST /manager/prepaid-package-billing/confirm
app.post("/manager/prepaid-package-billing/confirm", async (req, res) => {
  const actorEmail = String(req.body.actorEmail ?? "").trim();
  const clientEmail = String(req.body.clientEmail ?? "").trim().toLowerCase();
  const billingMonth = String(req.body.billingMonth ?? "").trim();
  if (!actorEmail || !clientEmail || !billingMonth || !/^\d{4}-\d{2}$/.test(billingMonth)) {
    return res.status(400).json({ error: "actorEmail, clientEmail, and billingMonth (YYYY-MM) are required" });
  }
  try {
    const result = await managerConfirmPrepaidPackageBilling({ actorEmail, clientEmail, billingMonth });
    if ("error" in result && result.error) {
      return res.status(400).json({ error: result.error });
    }
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to confirm" });
  }
});

// POST /manager/prepaid-package-billing/notify — in-app + optional Gmail (requires prior confirm)
app.post("/manager/prepaid-package-billing/notify", async (req, res) => {
  const actorEmail = String(req.body.actorEmail ?? "").trim();
  const clientEmail = String(req.body.clientEmail ?? "").trim().toLowerCase();
  const billingMonth = String(req.body.billingMonth ?? "").trim();
  const notifyApp = req.body.notifyApp === true;
  const notifyEmail = req.body.notifyEmail === true;
  const clientName = req.body.clientName == null ? "" : String(req.body.clientName);
  if (!actorEmail || !clientEmail || !billingMonth || !/^\d{4}-\d{2}$/.test(billingMonth)) {
    return res.status(400).json({ error: "actorEmail, clientEmail, and billingMonth (YYYY-MM) are required" });
  }
  if (!notifyApp && !notifyEmail) {
    return res.status(400).json({ error: "Set notifyApp and/or notifyEmail to true" });
  }
  try {
    const result = await managerNotifyPrepaidPackageBilling({
      actorEmail,
      clientEmail,
      billingMonth,
      clientName: clientName || undefined,
      notifyApp,
      notifyEmail
    });
    if ("error" in result && result.error) {
      return res.status(400).json({ error: result.error });
    }
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to send notifications" });
  }
});

// ── Gate parking tickets (per resident; unpaid amounts roll into monthly rent) ──

app.get("/manager/gate-parking-tickets", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  const email = String(req.query.email ?? "").trim().toLowerCase();
  if (!actorEmail || !email || !email.includes("@")) {
    return res.status(400).json({ error: "actorEmail and a valid resident email are required" });
  }
  if (!(await isPrivilegedSupportOperator(actorEmail))) {
    return res.status(403).json({ error: "Forbidden" });
  }
  try {
    const tickets = await prisma.gateParkingTicket.findMany({
      where: { residentEmail: email },
      orderBy: [{ periodMonth: "desc" }, { createdAt: "desc" }]
    });
    return res.json({ tickets });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to load tickets" });
  }
});

app.post("/manager/gate-parking-tickets", async (req, res) => {
  const actorEmail = String(req.body.actorEmail ?? "").trim();
  const email = String(req.body.email ?? "").trim().toLowerCase();
  const amountVnd = Number(req.body.amountVnd);
  const note = String(req.body.note ?? "").trim();
  const sessionStartRaw = req.body.sessionStartAt;
  const durationHoursRaw = req.body.durationHours;
  const periodMonthOverride = String(req.body.periodMonth ?? "").trim();

  if (!actorEmail || !email) {
    return res.status(400).json({ error: "actorEmail and email are required" });
  }
  if (!Number.isFinite(amountVnd) || amountVnd < 0) {
    return res.status(400).json({ error: "amountVnd must be a non-negative number" });
  }
  if (!(await isPrivilegedSupportOperator(actorEmail))) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const sessionStartAt =
    sessionStartRaw != null && String(sessionStartRaw).trim()
      ? new Date(String(sessionStartRaw).trim())
      : null;
  const durationHours =
    durationHoursRaw != null && String(durationHoursRaw).trim() !== ""
      ? Number(durationHoursRaw)
      : NaN;

  if (!sessionStartAt || Number.isNaN(sessionStartAt.getTime())) {
    return res.status(400).json({ error: "sessionStartAt (ISO date-time) is required" });
  }
  if (!Number.isFinite(durationHours) || durationHours <= 0) {
    return res.status(400).json({ error: "durationHours must be a positive number" });
  }

  let periodMonth: string;
  if (periodMonthOverride && /^\d{4}-\d{2}$/.test(periodMonthOverride)) {
    periodMonth = periodMonthOverride;
  } else {
    periodMonth = billingPeriodMonthForGateSession(sessionStartAt);
  }

  try {
    const ticket = await prisma.gateParkingTicket.create({
      data: {
        residentEmail: email,
        periodMonth,
        amountVnd: Math.round(amountVnd),
        sessionStartAt,
        durationHours,
        note: note || null,
        createdBy: actorEmail
      }
    });
    await logAction({
      actorEmail,
      actorRole: "manager",
      action: "gate_parking.create",
      entityType: "GateParkingTicket",
      entityId: ticket.id,
      entityLabel: email,
      details: `periodMonth=${periodMonth}; amountVnd=${Math.round(amountVnd)}`
    });
    return res.json({ ticket });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to create ticket" });
  }
});

app.patch("/manager/gate-parking-tickets/:id", async (req, res) => {
  const actorEmail = String(req.body.actorEmail ?? "").trim();
  const id = String(req.params.id ?? "").trim();
  if (!actorEmail || !id) {
    return res.status(400).json({ error: "actorEmail and ticket id are required" });
  }
  if (!(await isPrivilegedSupportOperator(actorEmail))) {
    return res.status(403).json({ error: "Forbidden" });
  }
  const existing = await prisma.gateParkingTicket.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Ticket not found" });
  }
  const data: {
    periodMonth?: string;
    amountVnd?: number;
    note?: string | null;
    paidAt?: Date | null;
    sessionStartAt?: Date | null;
    durationHours?: number | null;
  } = {};
  if (req.body.periodMonth != null) {
    const pm = String(req.body.periodMonth).trim();
    if (!/^\d{4}-\d{2}$/.test(pm)) {
      return res.status(400).json({ error: "periodMonth must be YYYY-MM" });
    }
    data.periodMonth = pm;
  }
  if (req.body.sessionStartAt !== undefined) {
    const raw = String(req.body.sessionStartAt ?? "").trim();
    if (!raw) {
      data.sessionStartAt = null;
    } else {
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ error: "sessionStartAt must be a valid ISO date-time" });
      }
      data.sessionStartAt = d;
    }
  }
  if (req.body.durationHours !== undefined) {
    const raw = req.body.durationHours;
    if (raw === null || raw === "") {
      data.durationHours = null;
    } else {
      const dh = Number(raw);
      if (!Number.isFinite(dh) || dh <= 0) {
        return res.status(400).json({ error: "durationHours must be positive when set" });
      }
      data.durationHours = dh;
    }
  }
  if (req.body.amountVnd != null) {
    const amt = Number(req.body.amountVnd);
    if (!Number.isFinite(amt) || amt < 0) {
      return res.status(400).json({ error: "amountVnd must be a non-negative number" });
    }
    data.amountVnd = Math.round(amt);
  }
  if (req.body.note !== undefined) {
    const n = req.body.note == null ? "" : String(req.body.note).trim();
    data.note = n ? n : null;
  }
  if (typeof req.body.markPaid === "boolean") {
    data.paidAt = req.body.markPaid ? new Date() : null;
  }
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: "No updates provided" });
  }
  try {
    const ticket = await prisma.gateParkingTicket.update({ where: { id }, data });
    await logAction({
      actorEmail,
      actorRole: "manager",
      action: "gate_parking.update",
      entityType: "GateParkingTicket",
      entityId: ticket.id,
      entityLabel: ticket.residentEmail,
      details: `changed=${Object.keys(data).join(",")}`
    });
    return res.json({ ticket });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to update ticket" });
  }
});

app.delete("/manager/gate-parking-tickets/:id", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  const id = String(req.params.id ?? "").trim();
  if (!actorEmail || !id) {
    return res.status(400).json({ error: "actorEmail and ticket id are required" });
  }
  if (!(await isPrivilegedSupportOperator(actorEmail))) {
    return res.status(403).json({ error: "Forbidden" });
  }
  try {
    const ticket = await prisma.gateParkingTicket.delete({ where: { id } });
    await logAction({
      actorEmail,
      actorRole: "manager",
      action: "gate_parking.delete",
      entityType: "GateParkingTicket",
      entityId: ticket.id,
      entityLabel: ticket.residentEmail,
      details: `periodMonth=${ticket.periodMonth}; amountVnd=${ticket.amountVnd}`
    });
    return res.json({ ok: true });
  } catch {
    return res.status(404).json({ error: "Ticket not found" });
  }
});

// GET /manager/monthly-rent-paid-map — batch paid flags for a calendar month (bed diagram, etc.)
app.get("/manager/monthly-rent-paid-map", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  const month = String(req.query.month ?? "").trim();

  if (!actorEmail || !month || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: "actorEmail and month (YYYY-MM) are required" });
  }
  if (!(await isPrivilegedSupportOperator(actorEmail))) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const rows = await prisma.monthlyRentStatus.findMany({
      where: { month },
      select: { email: true, isPaid: true }
    });
    const byEmail: Record<string, { isPaid: boolean; hasUnpaidComponents: boolean }> = {};
    for (const row of rows) {
      const email = row.email.toLowerCase();
      const componentUnpaid = await getRentComponentUnpaid(email, month);
      byEmail[email] = {
        isPaid: row.isPaid,
        hasUnpaidComponents: hasAnyUnpaidComponent(componentUnpaid)
      };
    }

    const cache = await readCachedClients();
    for (const client of cache?.rows ?? []) {
      const email = String(client["Địa chỉ email"] ?? "")
        .trim()
        .toLowerCase();
      if (!email || !email.includes("@")) {
        continue;
      }
      if (String(client["Hiện còn ở"] ?? "").trim() !== "1") {
        continue;
      }
      if (!isPrepaidRentCovered(client)) {
        continue;
      }
      const componentUnpaid = await getRentComponentUnpaid(email, month);
      const addOnsDue = hasUnpaidAddOnComponents(componentUnpaid);
      byEmail[email] = {
        isPaid: true,
        hasUnpaidComponents: addOnsDue
      };
    }

    return res.json({ month, byEmail });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to load rent map" });
  }
});

// POST /rent-paid-status/apply-coins — resident opts in/out of applying coins toward the current month bill
app.post("/rent-paid-status/apply-coins", async (req, res) => {
  const email = String(req.body.email ?? "").trim().toLowerCase();
  const applyCoinsTowardRent = req.body.applyCoinsTowardRent;
  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthRaw = String(req.body.month ?? "").trim();
  const month = /^\d{4}-\d{2}$/.test(monthRaw) ? monthRaw : defaultMonth;

  if (!email || !email.includes("@") || typeof applyCoinsTowardRent !== "boolean") {
    return res.status(400).json({ error: "email and applyCoinsTowardRent (boolean) are required" });
  }

  try {
    const client = await getActiveClientByEmail(email);
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }

    const existing = await prisma.monthlyRentStatus.findUnique({
      where: { email_month: { email, month } }
    });
    if (existing?.isPaid) {
      return res.status(400).json({ error: "Rent is already recorded as paid for this month; coin preference cannot be changed." });
    }
    if ((existing?.rentCoinRedeemCoins ?? 0) > 0 && applyCoinsTowardRent === false) {
      return res.status(400).json({
        error:
          "Coins have already been exchanged for this month's bill. Contact your manager if you need this adjusted."
      });
    }

    await prisma.monthlyRentStatus.upsert({
      where: { email_month: { email, month } },
      create: {
        email,
        month,
        isPaid: false,
        applyCoinsTowardRent,
        updatedBy: "resident-apply-coins"
      },
      update: {
        applyCoinsTowardRent,
        updatedBy: "resident-apply-coins"
      }
    });
    await logAction({
      actorEmail: email,
      actorRole: "resident",
      action: "rent.apply_coins",
      entityType: "MonthlyRentStatus",
      entityId: `${email}|${month}`,
      entityLabel: email,
      details: `applyCoinsTowardRent=${applyCoinsTowardRent}`
    });

    return res.json({ email, month, applyCoinsTowardRent });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to save preference" });
  }
});

// POST /rent-paid-status/redeem-coins-for-bill — resident confirms coin exchange (deducts sheet coins, locks redemption on the row)
app.post("/rent-paid-status/redeem-coins-for-bill", async (req, res) => {
  const email = String(req.body.email ?? "").trim().toLowerCase();
  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthRaw = String(req.body.month ?? "").trim();
  const month = /^\d{4}-\d{2}$/.test(monthRaw) ? monthRaw : defaultMonth;

  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "Valid email is required" });
  }

  try {
    const client = await getActiveClientByEmail(email);
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }
    const existing = await prisma.monthlyRentStatus.findUnique({
      where: { email_month: { email, month } }
    });
    if (existing?.isPaid) {
      return res.status(400).json({ error: "Rent is already recorded as paid for this month." });
    }
    if ((existing?.rentCoinRedeemCoins ?? 0) > 0) {
      return res.status(400).json({ error: "Coins have already been exchanged for this bill." });
    }
    if (existing?.applyCoinsTowardRent !== true) {
      return res.status(400).json({
        error: "Opt in to apply Cozoro Coins toward this bill first, then submit the exchange."
      });
    }

    const { breakdown } = await calculateRentBreakdownForBillingMonth(client, month, { managerDiscountVnd: 0 });
    const coinsToSpend = breakdown.recommendedCoinUsage;
    const valueVnd = breakdown.recommendedCoinValueVnd;
    if (!coinsToSpend || valueVnd <= 0) {
      return res.status(400).json({
        error: "There are no coins to exchange toward this bill (check your balance and the 10% cap)."
      });
    }

    const maHd = String(client["MÃ HD"] || client["MÃ HD".normalize("NFC")] || "").trim();
    if (!maHd) {
      return res.status(400).json({ error: "Contract code missing; cannot record coin adjustment." });
    }

    await managerAdjustCoins({
      maHd,
      delta: -coinsToSpend,
      reason: `Tiền phòng ${month} — đổi Cozoro Coins / Rent ${month} — coin exchange toward bill`,
      operator: email
    });

    await prisma.monthlyRentStatus.upsert({
      where: { email_month: { email, month } },
      create: {
        email,
        month,
        isPaid: false,
        applyCoinsTowardRent: true,
        rentCoinRedeemCoins: coinsToSpend,
        rentCoinRedeemValueVnd: valueVnd,
        rentCoinRedeemAt: new Date(),
        updatedBy: "resident-redeem-coins"
      },
      update: {
        rentCoinRedeemCoins: coinsToSpend,
        rentCoinRedeemValueVnd: valueVnd,
        rentCoinRedeemAt: new Date(),
        updatedBy: "resident-redeem-coins"
      }
    });
    await logAction({
      actorEmail: email,
      actorRole: "resident",
      action: "rent.redeem_coins",
      entityType: "MonthlyRentStatus",
      entityId: `${email}|${month}`,
      entityLabel: email,
      details: `coins=${coinsToSpend}; valueVnd=${valueVnd}`
    });

    const { breakdown: nextBreakdown } = await calculateRentBreakdownForBillingMonth(client, month, {
      managerDiscountVnd: 0
    });
    return res.json({
      email,
      month,
      rentCoinRedeemCoins: coinsToSpend,
      rentCoinRedeemValueVnd: valueVnd,
      rentCoinRedeemAt: new Date().toISOString(),
      breakdown: nextBreakdown
    });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to redeem coins" });
  }
});

// GET /rent-paid-status — client reads current month rent status + breakdown if unpaid
app.get("/rent-paid-status", async (req, res) => {
  const email = String(req.query.email ?? "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "Valid email required" });
  }

  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  try {
    const [record, clientCache, portalUx] = await Promise.all([
      prisma.monthlyRentStatus.findUnique({ where: { email_month: { email, month } } }),
      readCachedClients(),
      getPortalUxSettings()
    ]);

    const applyCoinsTowardRent = record?.applyCoinsTowardRent === true;

    const client = clientCache?.rows.find((r) => (r["Địa chỉ email"] ?? "").toLowerCase() === email);
    if (!client) {
      const nextPayment = await resolveAccountNextPaymentDate({ email });
      return res.json({
        email,
        month,
        isPaid: record?.isPaid ?? false,
        applyCoinsTowardRent,
        rentCoinRedeemCoins: record?.rentCoinRedeemCoins ?? null,
        rentCoinRedeemValueVnd: record?.rentCoinRedeemValueVnd ?? null,
        rentCoinRedeemAt: record?.rentCoinRedeemAt?.toISOString() ?? null,
        breakdown: null,
        onPrepaidPlan: false,
        nextPaymentDate: nextPayment.nextPaymentDate,
        nextPaymentDateSource: nextPayment.source,
        blockingRentDuePopupEnabled: portalUx.blockingRentDuePopupEnabled
      });
    }

    const paymentPlan = String(client["Bạn muốn thanh toán chi phí như thế nào?"] ?? "");
    const onPrepaidPlan = paymentPlan.includes("03 tháng") || paymentPlan.includes("06 tháng");
    const nextPayment = await resolveAccountNextPaymentDate({
      email,
      clientPackageExpiry: client["Ngày hết hạn gói đã thanh toán"] ?? null
    });

    if (onPrepaidPlan || (record?.isPaid ?? false)) {
      const baseEstimate = onPrepaidPlan ? await computePrepaidNextPaymentEstimate(client, month) : null;
      let prepaidNextPaymentEstimate = baseEstimate;
      if (baseEstimate) {
        const billing = await getConfirmedPrepaidBillingForResident(email, month);
        if (billing?.confirmed) {
          const withLines =
            billing.breakdownOverrides != null
              ? applyPrepaidBreakdownOverridesToEstimate(
                  baseEstimate,
                  billing.breakdownOverrides as PrepaidBreakdownOverrides
                )
              : baseEstimate;
          prepaidNextPaymentEstimate = {
            ...withLines,
            engineEstimatedTotalVnd: baseEstimate.estimatedTotalVnd,
            estimatedTotalVnd: billing.managerPackageTotalVnd,
            managerPackageNote: billing.managerNote ?? null,
            prepaidManagerConfirmed: true
          };
        }
      }
      return res.json({
        email,
        month,
        isPaid: record?.isPaid ?? onPrepaidPlan,
        applyCoinsTowardRent,
        rentCoinRedeemCoins: record?.rentCoinRedeemCoins ?? null,
        rentCoinRedeemValueVnd: record?.rentCoinRedeemValueVnd ?? null,
        rentCoinRedeemAt: record?.rentCoinRedeemAt?.toISOString() ?? null,
        breakdown: null,
        onPrepaidPlan,
        prepaidNextPaymentEstimate,
        nextPaymentDate: nextPayment.nextPaymentDate,
        nextPaymentDateSource: nextPayment.source,
        blockingRentDuePopupEnabled: portalUx.blockingRentDuePopupEnabled
      });
    }

    const { breakdown } = await calculateRentBreakdownForBillingMonth(client, month, {
      managerDiscountVnd: 0
    });
    return res.json({
      email,
      month,
      isPaid: false,
      applyCoinsTowardRent,
      rentCoinRedeemCoins: record?.rentCoinRedeemCoins ?? null,
      rentCoinRedeemValueVnd: record?.rentCoinRedeemValueVnd ?? null,
      rentCoinRedeemAt: record?.rentCoinRedeemAt?.toISOString() ?? null,
      breakdown,
      onPrepaidPlan: false,
      nextPaymentDate: nextPayment.nextPaymentDate,
      nextPaymentDateSource: nextPayment.source,
      blockingRentDuePopupEnabled: portalUx.blockingRentDuePopupEnabled
    });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to load rent status" });
  }
});

// GET /manager/portal-ux-settings — staff reads portal UX toggles
app.get("/manager/ai-usage-analytics", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim().toLowerCase();
  const days = Math.min(365, Math.max(1, Number.parseInt(String(req.query.days ?? "30"), 10) || 30));
  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin"], "Owner or app admin only.");
    return res.json(await getAiUsageAnalytics(days));
  } catch (error) {
    return res.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to load AI usage analytics."
    });
  }
});

app.get("/manager/bed-occupancy-history", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim().toLowerCase();
  const months = Math.min(120, Math.max(1, Number.parseInt(String(req.query.months ?? "24"), 10) || 24));
  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin"], "Only owners or app admins can view occupancy history.");
    return res.json(await getBedOccupancyHistory(months));
  } catch (error) {
    return res.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to load bed occupancy history."
    });
  }
});

app.get("/manager/member-tier-analytics", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim().toLowerCase();
  const sync = String(req.query.sync ?? "").trim() === "1";
  const historyLimit = Number.parseInt(String(req.query.historyLimit ?? "150"), 10);
  try {
    await requirePortalRole(
      actorEmail,
      ["owner", "app_admin"],
      "Only owners or app admins can view member tier analytics."
    );
    return res.json(
      await getMemberTierAnalytics({
        forceCoinsSync: sync,
        historyLimit: Number.isFinite(historyLimit) ? historyLimit : 150
      })
    );
  } catch (error) {
    return res.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to load member tier analytics."
    });
  }
});

app.post("/portal/visits", async (req, res) => {
  const parsed = z
    .object({
      email: z.string().email(),
      role: z.string().trim().max(40).optional(),
      path: z.string().trim().min(1).max(200),
      branchId: z.string().trim().max(10).optional(),
      device: z.enum(["mobile", "desktop", "tablet"]).optional()
    })
    .safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid visit payload" });
  }
  try {
    const result = await recordPortalVisit(parsed.data);
    return res.json({ ok: true, ...result });
  } catch (error) {
    return res.status(400).json({
      error: error instanceof Error ? error.message : "Unable to record visit."
    });
  }
});

app.get("/manager/portal-visit-analytics", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim().toLowerCase();
  const days = Number.parseInt(String(req.query.days ?? "14"), 10);
  try {
    await requirePortalRole(
      actorEmail,
      ["owner", "app_admin"],
      "Only owners or app admins can view portal visit analytics."
    );
    return res.json(
      await getPortalVisitAnalytics({
        days: Number.isFinite(days) ? days : 14
      })
    );
  } catch (error) {
    return res.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to load portal visit analytics."
    });
  }
});

app.post("/manager/bed-occupancy-history/capture", async (req, res) => {
  const actorEmail = String(req.body?.actorEmail ?? "").trim().toLowerCase();
  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin"], "Only owners or app admins can capture occupancy.");
    return res.json(await captureMonthlyBedOccupancy(new Date(), true));
  } catch (error) {
    return res.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to capture bed occupancy."
    });
  }
});


app.get("/manager/portal-ux-settings", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const settings = await getPortalUxSettings();
    return res.json(settings);
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// PUT /manager/portal-ux-settings — staff updates portal UX toggles
app.put("/manager/portal-ux-settings", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const actorEmail = String(body.actorEmail ?? "").trim();
  const blockingRentDuePopupEnabled = body.blockingRentDuePopupEnabled;
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }
  if (typeof blockingRentDuePopupEnabled !== "boolean") {
    return res.status(400).json({ error: "blockingRentDuePopupEnabled (boolean) is required" });
  }
  try {
    const settings = await updatePortalUxSettings(actorEmail, { blockingRentDuePopupEnabled });
    return res.json(settings);
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// GET /manager/cleaning-reward-settings — staff reads cleaning coin reward config
app.get("/manager/cleaning-reward-settings", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const settings = await getCleaningRewardSettings();
    return res.json(settings);
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// PUT /manager/cleaning-reward-settings — staff updates cleaning coin rewards
app.put("/manager/cleaning-reward-settings", async (req, res) => {
  const parsed = cleaningRewardSettingsPutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid cleaning reward settings payload" });
  }
  try {
    const settings = await updateCleaningRewardSettings(parsed.data.actorEmail, {
      baseRewards: parsed.data.baseRewards,
      selfAssignBonusMultiplier: parsed.data.selfAssignBonusMultiplier,
      selfAssignWeekendMultiplier: parsed.data.selfAssignWeekendMultiplier,
      selfAssignHolidayMultiplier: parsed.data.selfAssignHolidayMultiplier
    });
    return res.json(settings);
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

app.get("/manager/cleaning/reference-photos", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  const taskType = String(req.query.taskType ?? "").trim();
  const branchId = String(req.query.branchId ?? "").trim();
  const floorRaw = req.query.floor;

  if (!actorEmail || !taskType || !branchId) {
    return res.status(400).json({ error: "actorEmail, taskType, and branchId are required" });
  }
  if (!["KITCHEN_D2", "KITCHEN_D7", "TRASH_D7"].includes(taskType) || !["D2", "D7"].includes(branchId)) {
    return res.status(400).json({ error: "Invalid taskType or branchId" });
  }

  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const floor =
      floorRaw == null || floorRaw === ""
        ? undefined
        : Number.parseInt(String(floorRaw), 10);
    if (floorRaw != null && floorRaw !== "" && (floor == null || !Number.isFinite(floor) || floor <= 0)) {
      return res.status(400).json({ error: "Invalid floor" });
    }

    const typedTaskType = taskType as "KITCHEN_D2" | "KITCHEN_D7" | "TRASH_D7";
    const [photos, learnedPhotos, resolved] = await Promise.all([
      listCleaningReferencePhotos({
        taskType: typedTaskType,
        branchId,
        floor
      }),
      listLearnedCleaningReferencePhotos({
        taskType: typedTaskType,
        branchId,
        floor
      }),
      resolveCleaningReferencePhotos({
        taskType: typedTaskType,
        branchId,
        floor
      })
    ]);
    return res.json({
      source: resolved.source,
      photos: photos.map((photo) => ({
        ...photo,
        url: `${buildCleaningPhotoUrl(photo.storageName, actorEmail)}&kind=reference`
      })),
      learnedPhotos: learnedPhotos.map((photo) => ({
        ...photo,
        url: `${buildCleaningPhotoUrl(photo.storageName, actorEmail)}&kind=completion`,
        approvedAt: photo.approvedAt instanceof Date ? photo.approvedAt.toISOString() : photo.approvedAt
      }))
    });
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

app.post("/manager/cleaning/completion-photos/:id/exclude-reference", async (req, res) => {
  const actorEmail = String(req.body?.actorEmail ?? req.query.actorEmail ?? "").trim();
  const excluded = req.body?.excluded !== false;
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }

  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const photo = await setCleaningCompletionPhotoExcludedFromReference(
      req.params.id,
      excluded,
      actorEmail
    );
    return res.json({ photo });
  } catch (error) {
    return res.status(400).json({
      error: error instanceof Error ? error.message : "Unable to update completion photo"
    });
  }
});

app.post("/manager/cleaning/reference-photos", async (req, res) => {
  const parsed = cleaningPhotoUploadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid reference photo payload" });
  }

  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const photos = await uploadCleaningReferencePhotos({
      taskType: parsed.data.taskType,
      branchId: parsed.data.branchId,
      floor: parsed.data.floor,
      uploadedBy: parsed.data.actorEmail,
      photos: parsed.data.photos,
      caption: parsed.data.caption
    });
    return res.json({
      photos: photos.map((photo) => ({
        ...photo,
        url: `${buildCleaningPhotoUrl(photo.storageName, parsed.data.actorEmail)}&kind=reference`
      }))
    });
  } catch (error) {
    return res.status(400).json({
      error: error instanceof Error ? error.message : "Unable to upload reference photos"
    });
  }
});

app.delete("/manager/cleaning/reference-photos/:id", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }

  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const photo = await deactivateCleaningReferencePhoto(req.params.id, actorEmail);
    return res.json({ photo });
  } catch (error) {
    return res.status(400).json({
      error: error instanceof Error ? error.message : "Unable to remove reference photo"
    });
  }
});

app.get("/cleaning/photos/:storageName", async (request, response) => {
  const email = String(request.query.email ?? "").trim().toLowerCase();
  const storageName = String(request.params.storageName ?? "");
  const kind = String(request.query.kind ?? "completion").trim();

  if (!email) {
    return response.status(400).json({ error: "email query parameter is required" });
  }
  if (kind !== "reference" && kind !== "completion") {
    return response.status(400).json({ error: "kind must be reference or completion" });
  }

  try {
    const allowed =
      kind === "reference"
        ? await canViewCleaningReferencePhoto(email)
        : await canViewCleaningCompletionPhoto(storageName, email);
    if (!allowed) {
      return response.status(403).json({ error: "You do not have access to this cleaning photo." });
    }

    const bytes = await readCleaningPhotoBytes(storageName, kind);
    response.setHeader("Content-Type", "image/jpeg");
    response.setHeader("Cache-Control", "private, max-age=3600");
    return response.send(bytes);
  } catch (error) {
    return response.status(404).json({
      error: error instanceof Error ? error.message : "Cleaning photo not found"
    });
  }
});

app.get("/manager/cleaning/ai-benchmark", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  const daysRaw = req.query.days;

  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }

  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const days =
      daysRaw == null || daysRaw === ""
        ? undefined
        : Number.parseInt(String(daysRaw), 10);
    if (days != null && (!Number.isFinite(days) || days <= 0)) {
      return res.status(400).json({ error: "Invalid days" });
    }
    const report = await getCleaningAiBenchmarkReport(days != null ? { days } : undefined);
    return res.json(report);
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

app.get("/manager/cleaning/ai-benchmark-settings", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const settings = await getCleaningAiBenchmarkSettings();
    const report = await getCleaningAiBenchmarkReport();
    return res.json({ settings, autoSkipReady: report.autoSkipReady, autoSkipActive: report.autoSkipActive });
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

app.put("/manager/cleaning/ai-benchmark-settings", async (req, res) => {
  const parsed = cleaningAiBenchmarkSettingsPutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid AI benchmark settings payload" });
  }
  try {
    const settings = await updateCleaningAiBenchmarkSettings(parsed.data.actorEmail, {
      evaluationWindowDays: parsed.data.evaluationWindowDays,
      accuracyThresholdPercent: parsed.data.accuracyThresholdPercent,
      minSampleSize: parsed.data.minSampleSize,
      autoSkipManualAuditEnabled: parsed.data.autoSkipManualAuditEnabled
    });
    const report = await getCleaningAiBenchmarkReport();
    return res.json({ settings, autoSkipReady: report.autoSkipReady, autoSkipActive: report.autoSkipActive });
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// GET /manager/meta-ai-knowledge/access — whether this account may manage Meta AI fanpage doc sync
app.get("/manager/meta-ai-knowledge/access", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }

  return res.json({ allowed: isMetaAiKnowledgeAdmin(actorEmail) });
});

// GET /manager/meta-ai-knowledge/status — Meta AI Google Doc sync metadata (admin only)
app.get("/manager/meta-ai-knowledge/status", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }

  try {
    await requireMetaAiKnowledgeAdmin(actorEmail);
    const [status, customInstructions] = await Promise.all([
      getMetaAiKnowledgeStatus(),
      getMetaAiCustomInstructions()
    ]);
    return res.json({ ...status, customInstructions });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Forbidden";
    const statusCode = message.includes("Only the Meta AI knowledge admin") ? 403 : 500;
    return res.status(statusCode).json({ error: message });
  }
});

// POST /manager/meta-ai-knowledge/sync — push fanpage knowledge to Google Doc (admin only)
app.post("/manager/meta-ai-knowledge/sync", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const actorEmail = String(body.actorEmail ?? "").trim();
  const force = body.force === true;

  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }

  try {
    await requireMetaAiKnowledgeAdmin(actorEmail);
    const result = await syncMetaAiKnowledgeDocument({ force });
    return res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to sync Meta AI knowledge document";
    const statusCode = message.includes("Only the Meta AI knowledge admin") ? 403 : 500;
    return res.status(statusCode).json({ error: message });
  }
});

// GET /manager/meta-ai-knowledge/google-auth-url — OAuth reconnect for Docs scope (admin only)
app.get("/manager/meta-ai-knowledge/google-auth-url", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }

  try {
    await requireMetaAiKnowledgeAdmin(actorEmail);
    const authUrl = createAuthUrl();
    return res.json({ authUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create Google auth URL";
    const statusCode = message.includes("Only the Meta AI knowledge admin") ? 403 : 500;
    return res.status(statusCode).json({ error: message });
  }
});

// GET /manager/db-backup/status — owner reads DB backup sheet metadata
app.get("/manager/db-backup/status", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }
  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin"], "Only owners can manage database backups.");
    const status = await getDatabaseBackupStatus();
    return res.json(status);
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// POST /manager/db-backup/export — export MariaDB tables to Google Sheet tabs
app.post("/manager/db-backup/export", async (req, res) => {
  const actorEmail = String((req.body as Record<string, unknown>)?.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }
  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin"], "Only owners can manage database backups.");
    const result = await exportDatabaseToGoogleSheet(actorEmail);
    return res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to export database backup";
    return res.status(500).json({ error: message });
  }
});

// POST /manager/db-backup/restore — replace MariaDB from Google Sheet backup (destructive)
app.post("/manager/db-backup/restore", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const actorEmail = String(body.actorEmail ?? "").trim();
  const confirmPhrase = String(body.confirmPhrase ?? "").trim();
  const spreadsheetId = String(body.spreadsheetId ?? "").trim();

  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }
  if (confirmPhrase !== "RESTORE") {
    return res.status(400).json({ error: 'Type RESTORE in confirmPhrase to proceed.' });
  }
  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin"], "Only owners can manage database backups.");
    const result = await restoreDatabaseFromGoogleSheet({
      actorEmail,
      spreadsheetId: spreadsheetId || undefined
    });
    return res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to restore database backup";
    return res.status(500).json({ error: message });
  }
});

// GET /resident/guides — bilingual how-to / check-in sections for residents (public read)
app.get("/resident/guides", async (req, res) => {
  try {
    const categoryRaw = String(req.query.category ?? "all").trim().toLowerCase();
    const audienceRaw = String(req.query.audience ?? "both").trim().toLowerCase();
    const category =
      categoryRaw === "howto" || categoryRaw === "check_in" || categoryRaw === "all" ? categoryRaw : "all";
    const audience =
      audienceRaw === "long_term" || audienceRaw === "short_term" || audienceRaw === "both"
        ? audienceRaw
        : "both";
    const guides = await listResidentGuidesPublic({ category, audience });
    return res.json({ guides });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to load guides" });
  }
});

// Public alias for hostel / external clients (same filters as /resident/guides)
app.get("/api/public/resident-guides", async (req, res) => {
  try {
    const categoryRaw = String(req.query.category ?? "all").trim().toLowerCase();
    const audienceRaw = String(req.query.audience ?? "both").trim().toLowerCase();
    const category =
      categoryRaw === "howto" || categoryRaw === "check_in" || categoryRaw === "all" ? categoryRaw : "all";
    const audience =
      audienceRaw === "long_term" || audienceRaw === "short_term" || audienceRaw === "both"
        ? audienceRaw
        : "both";
    const guides = await listResidentGuidesPublic({ category, audience });
    return res.json({ guides });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unable to load guides" });
  }
});

// GET /manager/resident-guides — full list for editor; staff-only
app.get("/manager/resident-guides", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!actorEmail) {
    return res.status(400).json({ error: "actorEmail is required" });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const guides = await listResidentGuidesPublic({ category: "all", audience: "both" });
    return res.json({ guides });
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// POST /manager/resident-guides — create section (steps with optional image URLs, or video URL)
app.post("/manager/resident-guides", async (req, res) => {
  const parsed = createGuideSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid resident guide payload", details: parsed.error.flatten() });
  }
  try {
    const guide = await createResidentGuide(parsed.data);
    return res.json(guide);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to create guide";
    const code =
      msg.includes("Only managers") || msg.includes("Forbidden")
        ? 403
        : msg.includes("Unique constraint") || msg.includes("unique constraint")
          ? 409
          : 400;
    return res.status(code).json({ error: msg });
  }
});

// PATCH /manager/resident-guides/:id
app.patch("/manager/resident-guides/:id", async (req, res) => {
  const id = String(req.params.id ?? "").trim();
  if (!id) {
    return res.status(400).json({ error: "id is required" });
  }
  const parsed = updateGuideSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid resident guide payload", details: parsed.error.flatten() });
  }
  try {
    const guide = await updateResidentGuide(id, parsed.data);
    return res.json(guide);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to update guide";
    const code =
      msg === "Guide not found."
        ? 404
        : msg.includes("Only managers") || msg.includes("Forbidden")
          ? 403
          : 400;
    return res.status(code).json({ error: msg });
  }
});

// DELETE /manager/resident-guides/:id?actorEmail=
app.delete("/manager/resident-guides/:id", async (req, res) => {
  const id = String(req.params.id ?? "").trim();
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  if (!id || !actorEmail) {
    return res.status(400).json({ error: "id and actorEmail are required" });
  }
  try {
    await deleteResidentGuide(actorEmail, id);
    return res.json({ ok: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to delete guide";
    const code =
      msg.includes("Only managers") || msg.includes("Forbidden")
        ? 403
        : msg.includes("Record to delete does not exist") || msg.includes("not found")
          ? 404
          : 400;
    return res.status(code).json({ error: msg });
  }
});

// GET /manager/fridge-drain-schedule — next fridge drain / clean day (Google Calendar)
app.get("/manager/fridge-drain-schedule", async (req, res) => {
  const actorEmail = String(req.query.actorEmail ?? "").trim();
  const branchId = String(req.query.branchId ?? "").trim();
  if (!actorEmail || (branchId !== "D2" && branchId !== "D7")) {
    return res.status(400).json({ error: "actorEmail and branchId (D2 or D7) are required." });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const schedule = await getManagerFridgeDrainSchedule(branchId);
    return res.json(schedule);
  } catch (error) {
    return res.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// PUT /manager/fridge-drain-schedule — set cleaning day; OFF (day before) + ON times configurable (default 17:00 VN)
app.put("/manager/fridge-drain-schedule", async (req, res) => {
  const parsed = fridgeDrainSchedulePutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid fridge drain schedule payload" });
  }
  const automationError = getBranchAutomationClosedError(parsed.data.branchId);
  if (automationError) {
    return res.status(410).json({ error: automationError });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const result = await upsertFridgeDrainCleaningDate({
      branchId: parsed.data.branchId,
      cleaningDate: parsed.data.cleaningDate,
      offTime: parsed.data.offTime,
      onTime: parsed.data.onTime
    });
    return res.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to update calendar";
    const lower = msg.toLowerCase();
    const status =
      lower.includes("not configured") ||
      lower.includes("must be yyyy") ||
      lower.includes("must be hh:mm") ||
      lower.includes("invalid fridge schedule time")
        ? 400
        : lower.includes("staff only")
          ? 403
          : 500;
    return res.status(status).json({ error: msg });
  }
});

// POST /manager/coins/bulk-adjust — apply the same coin reason to multiple contracts
app.post("/manager/coins/bulk-adjust", async (request, response) => {
  const parsed = managerBulkCoinAdjustSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid bulk coin adjustment payload"
    });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail.trim(),
      ["manager", "owner", "app_admin"],
      "Only managers or owners can adjust client coins."
    );
    const results: Array<{ maHd: string; ok: boolean; currentCoins?: number; error?: string }> = [];
    for (let i = 0; i < parsed.data.items.length; i++) {
      const item = parsed.data.items[i];
      try {
        const result = await runWithWriteGuard({
          key: createWriteGuardKey("/manager/coins/bulk-adjust", {
            actorEmail: parsed.data.actorEmail,
            reason: parsed.data.reason,
            maHd: item.maHd,
            delta: item.delta,
            index: i
          }),
          duplicateMessage: "This bulk adjustment was just submitted. Please wait a few seconds.",
          action: () =>
            managerAdjustCoins({
              maHd: item.maHd,
              delta: item.delta,
              reason: `${parsed.data.reason.trim()} (bulk)`,
              operator: parsed.data.actorEmail.trim()
            })
        });
        results.push({ maHd: item.maHd, ok: true, currentCoins: result.currentCoins });
      } catch (error) {
        results.push({
          maHd: item.maHd,
          ok: false,
          error: error instanceof Error ? error.message : "Unable to adjust coins"
        });
      }
    }
    return response.json({ results });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// POST /manager/bulk/push — send the same web push to multiple resident emails
app.post("/manager/bulk/push", async (request, response) => {
  const parsed = managerBulkPushSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid bulk push payload"
    });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail.trim(),
      ["manager", "owner", "app_admin"],
      "Only managers or owners can send bulk notifications."
    );
    const emails = [...new Set(parsed.data.emails.map((e) => e.trim().toLowerCase()))];
    let sent = 0;
    for (const email of emails) {
      await sendPushToEmail(email, parsed.data.title.trim(), parsed.data.body.trim(), "/");
      sent += 1;
    }
    return response.json({ ok: true, attempted: emails.length });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// POST /manager/branch-broadcast — push to all active clients in a branch and queue first-open prompt
app.post("/manager/branch-broadcast", async (request, response) => {
  const parsed = managerBranchBroadcastSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid branch broadcast payload"
    });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail.trim(),
      ["manager", "owner", "app_admin"],
      "Only managers or owners can send branch notifications."
    );
    const allClients = await getManagerClients();
    const recipientEmails = [...new Set(
      allClients
        .filter((c) => normalizeClientBranch(c.branch) === parsed.data.branch)
        .map((c) => c.email.trim().toLowerCase())
        .filter(Boolean)
    )];
    if (!recipientEmails.length) {
      return response.status(400).json({ error: "No active clients found for this branch." });
    }

    for (const email of recipientEmails) {
      await sendPushToEmail(email, parsed.data.title.trim(), parsed.data.body.trim(), "/");
    }

    const file = await readBranchBroadcasts();
    file.notices.unshift({
      id: randomUUID(),
      branch: parsed.data.branch,
      title: parsed.data.title.trim(),
      body: parsed.data.body.trim(),
      sentAt: new Date().toISOString(),
      sentBy: parsed.data.actorEmail.trim().toLowerCase(),
      recipientEmails,
      readBy: []
    });
    if (file.notices.length > 200) {
      file.notices = file.notices.slice(0, 200);
    }
    await writeBranchBroadcasts(file);

    return response.json({ ok: true, attempted: recipientEmails.length });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

// GET /clients/branch-broadcasts/pending?email=... — first-open prompt queue for residents
app.get("/clients/branch-broadcasts/pending", async (request, response) => {
  const email = String(request.query.email ?? "").trim().toLowerCase();
  const emailCheck = z.string().email().safeParse(email);
  if (!emailCheck.success) {
    return response.status(400).json({ error: "Invalid email" });
  }
  try {
    const matched = await getActiveClientByEmail(email);
    if (!matched) {
      return response.json({ notices: [] });
    }
    const branch = normalizeClientBranch(String(matched[CLIENT_BRANCH_COLUMN] ?? ""));
    const file = await readBranchBroadcasts();
    const notices = file.notices
      .filter((n) => n.branch === branch && n.recipientEmails.includes(email) && !n.readBy.includes(email))
      .slice(0, 3)
      .map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        sentAt: n.sentAt,
        branch: n.branch
      }));
    return response.json({ notices });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to load notices" });
  }
});

app.post("/clients/branch-broadcasts/:id/read", async (request, response) => {
  const parsed = residentBroadcastReadSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid read payload" });
  }
  try {
    const email = parsed.data.email.trim().toLowerCase();
    const file = await readBranchBroadcasts();
    const notice = file.notices.find((n) => n.id === request.params.id);
    if (!notice) {
      return response.status(404).json({ error: "Notice not found" });
    }
    if (!notice.recipientEmails.includes(email)) {
      return response.status(403).json({ error: "This notice is not available for this account." });
    }
    if (!notice.readBy.includes(email)) {
      notice.readBy.push(email);
      await writeBranchBroadcasts(file);
    }
    return response.json({ ok: true });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to mark notice as read" });
  }
});

function formatVndForReminder(value: number | null | undefined) {
  const amount = Number.isFinite(value) ? Number(value) : 0;
  return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
}

/** Match portal `normalizeBranchLabel` (manager-client) for Branch Tools scope. */
function normalizeBranchLabelForUnpaidReminder(value: string): string {
  const normalized = value.trim().toUpperCase().replace(/\s+/g, "");
  if (normalized === "7" || normalized === "D7" || normalized.includes("D7")) {
    return "D7";
  }
  if (normalized === "2" || normalized === "D2" || normalized.includes("D2")) {
    return "D2";
  }
  return value.trim() || "Unknown";
}

/**
 * Same eligibility as the manager UI unpaid marker + unpaid reminder list:
 * active stay "1"; monthly clients when rent is unpaid or add-on components are marked unpaid;
 * prepaid-package clients when add-on components (parking, gate, laundry, fines) are marked unpaid.
 */
async function collectEligibleUnpaidReminderEmails(
  clients: Awaited<ReturnType<typeof getManagerClients>>,
  month: string,
  branchFilter?: "D2" | "D7"
): Promise<string[]> {
  const rentRows = await prisma.monthlyRentStatus.findMany({
    where: { month },
    select: { email: true, isPaid: true }
  });
  const paidByEmail = new Map(rentRows.map((row) => [row.email.trim().toLowerCase(), row.isPaid]));

  const seen = new Set<string>();
  const out: string[] = [];
  for (const client of clients) {
    if (String(client.activeStay ?? "").trim() !== "1") continue;
    const email = client.email.trim().toLowerCase();
    if (!email) continue;
    if (branchFilter) {
      const b = normalizeBranchLabelForUnpaidReminder(String(client.branch ?? ""));
      if (b !== branchFilter) continue;
    }

    const componentUnpaid = await getRentComponentUnpaid(email, month);
    const prepaidCovered = isPrepaidRentCovered(client.row);
    const isPaid = paidByEmail.get(email) === true;
    const eligible = prepaidCovered
      ? hasUnpaidAddOnComponents(componentUnpaid)
      : !isPaid || hasAnyUnpaidComponent(componentUnpaid);
    if (!eligible) continue;

    if (seen.has(email)) continue;
    seen.add(email);
    out.push(email);
  }
  return out;
}

function pickClientString(client: Record<string, string> | null, keys: string[]) {
  if (!client) return "";
  for (const key of keys) {
    const value = String(client[key] ?? "").trim();
    if (value) return value;
  }
  return "";
}

async function buildPaymentReminderEmailBody(input: {
  email: string;
  month: string;
  managerNote: string;
  includeEnglishCopy?: boolean;
}) {
  const email = input.email.trim().toLowerCase();
  const client = await getActiveClientByEmail(email);
  const now = new Date();
  const dueDate =
    pickClientString(client, ["Ngày hết hạn gói đã thanh toán", "ngày hết hạn gói đã thanh toán"]) ||
    "Vui lòng xem trên cổng cư dân";

  let totalDueVnd: number | null = null;
  let breakdownLines: string[] = [];

  if (client) {
    const paymentPlan = String(client["Bạn muốn thanh toán chi phí như thế nào?"] ?? "");
    const onPrepaidPlan = paymentPlan.includes("03 tháng") || paymentPlan.includes("06 tháng");
    const componentUnpaid = await getRentComponentUnpaid(email, input.month);
    const prepaidCovered = isPrepaidRentCovered(client);
    if (prepaidCovered && hasUnpaidAddOnComponents(componentUnpaid)) {
      const { breakdown } = await calculateRentBreakdownForBillingMonth(client, input.month, {
        managerDiscountVnd: 0
      });
      const lines: string[] = [];
      let addOnTotalVnd = 0;
      if (componentUnpaid.parking) {
        addOnTotalVnd += breakdown.parkingFeeVnd;
        lines.push(`Phí gửi xe: ${formatVndForReminder(breakdown.parkingFeeVnd)}`);
      }
      if (componentUnpaid.gateParking) {
        addOnTotalVnd += breakdown.gateParkingFeeVnd;
        lines.push(`Phí giữ xe cổng: ${formatVndForReminder(breakdown.gateParkingFeeVnd)}`);
      }
      if (componentUnpaid.laundry) {
        addOnTotalVnd += breakdown.laundryFeeVnd;
        lines.push(`Phí giặt tiền mặt: ${formatVndForReminder(breakdown.laundryFeeVnd)}`);
      }
      if (componentUnpaid.fines) {
        addOnTotalVnd += breakdown.finesVnd;
        lines.push(`Tiền phạt chưa thanh toán: ${formatVndForReminder(breakdown.finesVnd)}`);
      }
      totalDueVnd = addOnTotalVnd;
      breakdownLines = lines;
    } else if (onPrepaidPlan) {
      const estimate = await computePrepaidNextPaymentEstimate(client, input.month);
      if (estimate) {
        totalDueVnd = estimate.estimatedTotalVnd;
        breakdownLines = [
          `Tổng gói ước tính: ${formatVndForReminder(estimate.estimatedTotalVnd)}`,
          `Phí theo gói (chu kỳ): ${formatVndForReminder(estimate.packageRecurringSubtotalVnd)}`,
          `Khoản phát sinh giữa kỳ (nếu có): ${formatVndForReminder(estimate.midCyclePayablesVnd)}`
        ];
      }
    } else {
      const { breakdown } = await calculateRentBreakdownForBillingMonth(client, input.month, {
        managerDiscountVnd: 0
      });
      totalDueVnd = breakdown.finalTotalVnd;
      breakdownLines = [
        `Tiền phòng cơ bản: ${formatVndForReminder(breakdown.baseRent)}`,
        `Phụ phí thời hạn: ${formatVndForReminder(breakdown.tenureSurchargeVnd)}`,
        `Điều chỉnh tháng: ${formatVndForReminder(breakdown.monthlyAdjustmentVnd)}`,
        `Phí gửi xe: ${formatVndForReminder(breakdown.parkingFeeVnd + breakdown.gateParkingFeeVnd)}`,
        `Phí giặt tiền mặt: ${formatVndForReminder(breakdown.laundryFeeVnd)}`,
        `Tiền phạt chưa thanh toán: ${formatVndForReminder(breakdown.finesVnd)}`,
        `Khuyến mãi/giảm trừ: -${formatVndForReminder(
          breakdown.professionalDiscountVnd + breakdown.planDiscountVnd + breakdown.managerDiscountVnd
        )}`,
        `Quy đổi coins: -${formatVndForReminder(breakdown.recommendedCoinValueVnd)} (${breakdown.recommendedCoinUsage} coins)`
      ];
    }
  }

  const greetingName = pickClientString(client, ["Họ và tên", "HỌ VÀ TÊN", "Tên", "TÊN"]) || email;
  const detailedTotal = totalDueVnd != null ? formatVndForReminder(totalDueVnd) : "Vui lòng kiểm tra trong portal";
  const detailBlock = breakdownLines.length
    ? breakdownLines.map((line) => `- ${line}`).join("\n")
    : "- Hiện chưa đọc được bảng chi tiết tự động. Vui lòng mở Resident Portal > Payments để xem đầy đủ.";
  const managerNote = input.managerNote.trim();
  const englishHeader = totalDueVnd != null ? formatVndForReminder(totalDueVnd) : "Please check in Resident Portal";
  const englishBreakdown = breakdownLines.length
    ? breakdownLines
        .map((line) =>
          line
            .replace("Tổng gói ước tính", "Estimated package total")
            .replace("Phí theo gói (chu kỳ)", "Package recurring subtotal")
            .replace("Khoản phát sinh giữa kỳ (nếu có)", "Mid-cycle payable items")
            .replace("Tiền phòng cơ bản", "Base rent")
            .replace("Phụ phí thời hạn", "Tenure surcharge")
            .replace("Điều chỉnh tháng", "Monthly adjustment")
            .replace("Phí gửi xe", "Parking fees")
            .replace("Phí giữ xe cổng", "Gate parking fees")
            .replace("Phí giặt tiền mặt", "Cash laundry fee")
            .replace("Tiền phạt chưa thanh toán", "Unpaid fines")
            .replace("Khuyến mãi/giảm trừ", "Discounts")
            .replace("Quy đổi coins", "Coin redemption")
        )
        .map((line) => `- ${line}`)
        .join("\n")
    : "- Automated detail breakdown is not available yet. Please open Resident Portal > Payments.";

  const vietnameseBody = [
    `Chào bạn ${greetingName},`,
    "",
    "Cozoro gửi bạn nhắc thanh toán kỳ hiện tại.",
    `- Hạn thanh toán: ${dueDate}`,
    `- Tổng cần thanh toán tạm tính: ${detailedTotal}`,
    "",
    "Chi tiết khoản cần thanh toán:",
    detailBlock,
    "",
    managerNote ? `Ghi chú từ quản lý: ${managerNote}` : "Nếu bạn đã thanh toán gần đây, bạn có thể bỏ qua email này.",
    "",
    "Bạn vui lòng mở Resident Portal để xác nhận chi tiết và hoàn tất thanh toán sớm để tránh gián đoạn tính năng.",
    "",
    `Thời điểm gửi: ${now.toLocaleString("vi-VN")}`,
    "",
    "Cảm ơn bạn."
  ].join("\n");

  if (!input.includeEnglishCopy) {
    return vietnameseBody;
  }

  const englishBody = [
    "",
    "----- English copy -----",
    `Hello ${greetingName},`,
    "",
    "This is a friendly reminder for your current payment cycle.",
    `- Due date: ${dueDate}`,
    `- Estimated total due: ${englishHeader}`,
    "",
    "Payment breakdown:",
    englishBreakdown,
    "",
    managerNote
      ? `Manager note: ${managerNote}`
      : "If you have already completed payment recently, please ignore this reminder.",
    "",
    "Please open Resident Portal to review details and complete payment to avoid feature interruption.",
    "",
    `Sent at: ${now.toLocaleString("en-US")}`,
    "",
    "Thank you."
  ].join("\n");

  return `${vietnameseBody}\n${englishBody}`;
}

app.post("/manager/payment-reminders/send", async (request, response) => {
  const parsed = managerPaymentReminderSendSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid payment reminder payload" });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail.trim(),
      ["manager", "owner", "app_admin"],
      "Only managers or owners can send payment reminders."
    );
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const allClients = await getManagerClients();
    const branchFilter = parsed.data.branch;
    const eligibleUnpaidEmails = await collectEligibleUnpaidReminderEmails(allClients, month, branchFilter);
    const eligibleSet = new Set(eligibleUnpaidEmails);

    const recipientEmails =
      parsed.data.mode === "single"
        ? [String(parsed.data.email ?? "").trim().toLowerCase()].filter(Boolean)
        : parsed.data.mode === "batch_selected"
          ? (() => {
              const wanted = Array.from(
                new Set((parsed.data.emails ?? []).map((email) => email.trim().toLowerCase()).filter(Boolean))
              );
              return branchFilter ? wanted.filter((email) => eligibleSet.has(email)) : wanted;
            })()
          : eligibleUnpaidEmails;
    const filteredRecipientEmails = recipientEmails.filter((email) => eligibleSet.has(email));

    if (!filteredRecipientEmails.length) {
      return response.status(400).json({ error: "No recipients were found." });
    }

    const title = parsed.data.title?.trim() || "Nhắc thanh toán tiền phòng";
    const body = parsed.data.body.trim();
    const results: Array<{ email: string; popup?: boolean; inApp?: boolean; emailSent?: boolean; error?: string }> = [];

    const popupFile = parsed.data.sendPopup ? await readPaymentRequirementNotices() : null;

    for (const email of filteredRecipientEmails) {
      const result: { email: string; popup?: boolean; inApp?: boolean; emailSent?: boolean; error?: string } = { email };
      try {
        if (parsed.data.sendPopup && popupFile) {
          popupFile.notices.unshift({
            id: randomUUID(),
            title,
            body,
            sentAt: now.toISOString(),
            sentBy: parsed.data.actorEmail.trim().toLowerCase(),
            recipientEmails: [email],
            readBy: []
          });
          result.popup = true;
        }
        if (parsed.data.sendInAppMessage) {
          const inAppBody = await buildPaymentReminderEmailBody({
            email,
            month,
            managerNote: body,
            includeEnglishCopy: false
          });
          await postOperatorSupportMessageToResident({
            operatorEmail: parsed.data.actorEmail,
            residentEmail: email,
            body: `${title}\n\n${inAppBody}`
          });
          result.inApp = true;
        }
        if (parsed.data.sendEmail) {
          const emailBody = await buildPaymentReminderEmailBody({
            email,
            month,
            managerNote: body,
            includeEnglishCopy: parsed.data.includeEnglishCopy === true
          });
          await sendGmailReceipt({
            to: email,
            subject: title,
            body: emailBody
          });
          result.emailSent = true;
        }
      } catch (error) {
        result.error = error instanceof Error ? error.message : "Send failed";
      }
      results.push(result);
    }

    if (popupFile) {
      if (popupFile.notices.length > 500) {
        popupFile.notices = popupFile.notices.slice(0, 500);
      }
      await writePaymentRequirementNotices(popupFile);
    }

    return response.json({
      ok: true,
      month,
      mode: parsed.data.mode,
      attempted: filteredRecipientEmails.length,
      unpaidCount: eligibleUnpaidEmails.length,
      results
    });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Forbidden" });
  }
});

app.get("/clients/payment-requirement-notices/pending", async (request, response) => {
  const email = String(request.query.email ?? "").trim().toLowerCase();
  const emailCheck = z.string().email().safeParse(email);
  if (!emailCheck.success) {
    return response.status(400).json({ error: "Invalid email" });
  }
  try {
    const file = await readPaymentRequirementNotices();
    const notices = file.notices
      .filter((notice) => notice.recipientEmails.includes(email) && !notice.readBy.includes(email))
      .slice(0, 3)
      .map((notice) => ({
        id: notice.id,
        title: notice.title,
        body: notice.body,
        sentAt: notice.sentAt
      }));
    return response.json({ notices });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to load notices" });
  }
});

app.post("/clients/payment-requirement-notices/:id/read", async (request, response) => {
  const parsed = residentPaymentRequirementReadSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid read payload" });
  }
  try {
    const email = parsed.data.email.trim().toLowerCase();
    const file = await readPaymentRequirementNotices();
    const notice = file.notices.find((entry) => entry.id === request.params.id);
    if (!notice) {
      return response.status(404).json({ error: "Notice not found" });
    }
    if (!notice.recipientEmails.includes(email)) {
      return response.status(403).json({ error: "This notice is not available for this account." });
    }
    if (!notice.readBy.includes(email)) {
      notice.readBy.push(email);
      await writePaymentRequirementNotices(file);
    }
    return response.json({ ok: true });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to mark notice as read" });
  }
});

// ─── Short-term / Hostel portal ──────────────────────────────────────────────

// Tracks which hostel booking IDs have been confirmed by a manager
const HOSTEL_IMPORTED_IDS_PATH = process.env.HOSTEL_IMPORTED_IDS_PATH
  ?? path.join(process.cwd(), "data", "hostel-imported-ids.json");

// Table name for hostel bookings in MySQL (shared DB with standalone server)
const HOSTEL_BOOKING_TABLE = process.env.HOSTEL_BOOKING_TABLE ?? "guest_stay_bookings";

type StandaloneBooking = {
  id: string;
  guestName: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  pricing: {
    nights: number;
    nightlyRate: number;
    cleaningFee?: number;
    discountPercent?: number;
    subtotal?: number;
    discountAmount?: number;
    total: number;
  };
  source?: string;
  status: string;
  paymentStatus: string;
  mainAppImported?: boolean;
  mainAppBranch?: string;
  mainAppBed?: string;
  createdAt: string;
};

async function readImportedIds(): Promise<Set<string>> {
  try {
    const raw = await readFile(HOSTEL_IMPORTED_IDS_PATH, "utf8");
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

async function addImportedId(id: string): Promise<void> {
  const ids = await readImportedIds();
  ids.add(id);
  await writeFile(HOSTEL_IMPORTED_IDS_PATH, JSON.stringify([...ids], null, 2), "utf8");
}

function formatDbDate(val: unknown): string {
  return formatHostelBookingDateKey(val);
}

async function readHostelBookings(): Promise<StandaloneBooking[]> {
  try {
    const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
      `SELECT id, guest_name, guest_email, guest_phone, branch_id, bed_number,
              check_in, check_out, nights, nightly_rate, subtotal_amount,
              discount_percent, discount_amount, total_amount,
              status, payment_status, source, created_at
       FROM \`${HOSTEL_BOOKING_TABLE}\`
       ORDER BY created_at DESC
       LIMIT 500`
    );
    const importedIds = await readImportedIds();
    return rows.map((row) => ({
      id: String(row.id ?? ""),
      guestName: String(row.guest_name ?? ""),
      email: String(row.guest_email ?? ""),
      phone: String(row.guest_phone ?? ""),
      checkIn: formatDbDate(row.check_in),
      checkOut: formatDbDate(row.check_out),
      pricing: {
        nights: Number(row.nights ?? 0),
        nightlyRate: Number(row.nightly_rate ?? 0),
        subtotal: Number(row.subtotal_amount ?? 0),
        discountPercent: Number(row.discount_percent ?? 0),
        discountAmount: Number(row.discount_amount ?? 0),
        total: Number(row.total_amount ?? 0),
      },
      source: String(row.source ?? ""),
      status: String(row.status ?? ""),
      paymentStatus: String(row.payment_status ?? ""),
      mainAppImported: importedIds.has(String(row.id ?? "")),
      mainAppBranch: String(row.branch_id ?? ""),
      mainAppBed: String(row.bed_number ?? ""),
      createdAt: row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at ?? ""),
    }));
  } catch {
    return [];
  }
}

app.get("/manager/short-term/config", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const config = await getShortTermConfig();
    return response.json(config);
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load config" });
  }
});

app.put("/manager/short-term/config", async (request, response) => {
  const { actorEmail, ...patch } = request.body as { actorEmail: string; [key: string]: unknown };
  if (!actorEmail) return response.status(400).json({ error: "actorEmail required" });
  try {
    const config = await updateShortTermConfig(actorEmail, patch as Parameters<typeof updateShortTermConfig>[1]);
    return response.json(config);
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to update config" });
  }
});

app.post("/internal/guest-auth/send-code", async (req, res) => {
  if (!isAuthorizedInternalRequest(req)) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const code = String(req.body?.code ?? "").trim();
  const siteTitle = String(req.body?.siteTitle ?? "CozoroHome Guest Booking").trim();
  const honeypot = String(req.body?.website ?? req.body?.company ?? "").trim();

  if (!email || !code) {
    return res.status(400).json({ error: "email and code are required" });
  }

  if (honeypot) {
    return res.json({ ok: true });
  }

  try {
    await assertGuestAuthRateLimit(email, normalizeIp(req.get("x-forwarded-for") || req.ip || req.socket.remoteAddress || ""));
    await sendGmailReceipt({
      to: email,
      subject: `[${siteTitle}] Email verification code`,
      body: [
        `Your verification code is: ${code}`,
        "",
        "Enter this code in the guest booking page to verify your email before booking.",
        "If you did not request this code, you can ignore this email."
      ].join("\n")
    });

    return res.json({ ok: true });
  } catch (error) {
    const statusCode = typeof (error as { statusCode?: number })?.statusCode === "number" ? (error as { statusCode?: number }).statusCode! : 500;
    return res.status(statusCode).json({ error: error instanceof Error ? error.message : "Unable to send verification code" });
  }
});

app.post("/internal/hostel-account/create", async (req, res) => {
  if (!isAuthorizedInternalRequest(req)) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }

  try {
    const result = await createPortalPassword({
      email,
      password,
      mustChangePassword: false
    });
    return res.status(201).json({ email, ...result });
  } catch (error) {
    return res.status(400).json({ error: error instanceof Error ? error.message : "Unable to create account" });
  }
});

app.post("/internal/hostel-account/login", async (req, res) => {
  if (!isAuthorizedInternalRequest(req)) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }

  try {
    const result = await verifyStoredPortalPassword({ email, password });
    return res.json({ ok: true, email, mustChangePassword: result.mustChangePassword });
  } catch (error) {
    return res.status(400).json({ error: error instanceof Error ? error.message : "Unable to sign in" });
  }
});

app.get("/api/public/prospect-assistant/settings", async (_request, response) => {
  try {
    const settings = await getProspectAssistantPublicSettings();
    return response.json(settings);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load prospect assistant settings"
    });
  }
});

app.put("/api/public/prospect-assistant/settings", async (request, response) => {
  const parsed = z.object({
    actorEmail: z.string().email(),
    referralDiscountVnd: z.coerce.number().int().nonnegative()
  }).safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid prospect assistant settings payload" });
  }

  try {
    const settings = await updateProspectAssistantSettings(parsed.data);
    return response.json(settings);
  } catch (error) {
    return response.status(403).json({
      error: error instanceof Error ? error.message : "Unable to update prospect assistant settings"
    });
  }
});

app.post("/api/public/prospect-assistant/referral-check", async (request, response) => {
  const parsed = z.object({
    referrerName: z.string().trim().min(1),
    referrerPhone: z.string().trim().min(1)
  }).safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid referral check payload" });
  }

  try {
    const result = await checkProspectReferralEligibility(parsed.data);
    return response.json(result);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to check referral eligibility"
    });
  }
});

app.get("/api/public/register/availability", async (request, response) => {
  const parsed = prospectAvailabilityQuerySchema.safeParse({
    branchId: request.query.branchId,
    sex: request.query.sex
  });

  if (!parsed.success) {
    return response.status(400).json({ error: "A valid branchId and sex are required" });
  }

  const branchClosedError = getBranchRegistrationClosedError(parsed.data.branchId);
  if (branchClosedError) {
    return response.status(400).json({ error: branchClosedError });
  }

  try {
    const availability = await getProspectBedAvailability(parsed.data);
    return response.json(availability);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load register availability"
    });
  }
});

// Public: upload ID scan for registration (stored in api/data/id-scans/)
app.post("/api/public/register/id-scan", express.raw({ type: "*/*", limit: "10mb" }), async (request, response) => {
  const originalName = String(request.query.filename ?? "id.jpg");
  try {
    const dir = path.join(process.cwd(), "data", "id-scans");
    await import("node:fs/promises").then((fs) => fs.mkdir(dir, { recursive: true }));
    const ext = path.extname(originalName) || ".jpg";
    const fileName = `id-${Date.now()}-${randomUUID()}${ext}`;
    const filePath = path.join(dir, fileName);
    await new Promise<void>((resolve, reject) => {
      const ws = createWriteStream(filePath);
      ws.on("finish", resolve);
      ws.on("error", reject);
      ws.end(request.body as Buffer);
    });
    return response.json({ ok: true, fileName });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Upload failed" });
  }
});

app.get("/api/public/referral-program", async (_request, response) => {
  try {
    const marketing = await getReferralProgramPublicMarketing();
    return response.json(marketing);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to load referral program"
    });
  }
});

app.get("/api/public/referral/lookup", async (request, response) => {
  const code = String(request.query.code ?? "").trim();
  if (!code) {
    return response.status(400).json({ error: "code is required" });
  }

  try {
    const marketing = await getReferralProgramPublicMarketing();
    if (!marketing.enabled) {
      return response.json({ ok: false, error: "inactive" });
    }

    const cache = await readCachedClients();
    const referrer = resolveReferrerFromCode(code, cache?.rows ?? []);
    if (!referrer) {
      return response.json({ ok: false, error: "invalid" });
    }

    const name = referrer.name.trim();
    const referrerNameHint =
      name.length > 2 ? `${name.slice(0, 1)}***${name.slice(-1)}` : "***";

    return response.json({ ok: true, referrerNameHint });
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to look up referral code"
    });
  }
});

app.post("/api/public/referral/quote", async (request, response) => {
  const parsed = referralQuoteSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid referral quote payload" });
  }
  try {
    const { code, product, contractMonths, nights } = parsed.data;
    if (product === "long_term" && contractMonths === undefined) {
      return response.status(400).json({ error: "contractMonths is required for long_term" });
    }
    if (product === "hostel" && nights === undefined) {
      return response.status(400).json({ error: "nights is required for hostel" });
    }
    const result = await quoteReferralOffer({
      code,
      product,
      contractMonths,
      nights
    });
    if (!result.ok) {
      return response.status(400).json({ error: result.error });
    }
    return response.json(result);
  } catch (error) {
    return response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to quote referral"
    });
  }
});

app.post("/api/public/register", async (request, response) => {
  const parsed = publicRegistrationSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid register submission payload" });
  }

  const branchClosedError = getBranchRegistrationClosedError(parsed.data.branchId);
  if (branchClosedError) {
    return response.status(400).json({ error: branchClosedError });
  }

  try {
    if (await anyClientRowExistsForEmail(parsed.data.email)) {
      return response.status(400).json({
        error:
          "This email already has a registration record. Contact staff if you are extending a contract or re-applying."
      });
    }

    // Resolve configurable cleaning opt-out fee for this branch
    const branchSettings = await getBranchPricingSettings(parsed.data.branchId);
    const configuredCleaningFeeVnd = branchSettings.cleaningOptOutFeeVnd;

    const tierChoices = await resolveParkingTierChoicesForBed(parsed.data.branchId, parsed.data.bedNumber);
    let parkingFeeVnd = 0;
    let parkingPlanSummary: string | undefined;
    if (parsed.data.hasMotorbike) {
      const optId = parsed.data.parkingOptionId?.trim();
      const match =
        (optId ? tierChoices.find((c) => c.id === optId) : undefined) ??
        (tierChoices.length === 1 ? tierChoices[0] : undefined);
      if (!match) {
        return response.status(400).json({ error: "Select a motorbike parking plan." });
      }
      parkingFeeVnd = match.feeVnd;
      const label = match.labelEn;
      parkingPlanSummary = `${label} — ${match.feeVnd.toLocaleString("vi-VN")} ₫/month`;
    }

    let mergedAdditionalTerms = parsed.data.additionalTerms?.trim() ?? "";
    let referralNoteLine: string | undefined;
    let referralDiscountVnd = 0;
    let referralRewards: {
      newUserCoins: number;
      referrerCoins: number;
      referrerMaHd: string;
    } | null = null;

    const referralCodeRaw = parsed.data.referralCode?.trim();
    if (referralCodeRaw) {
      const referralResolution = await resolveReferralForNewRegistration({
        registrantEmail: parsed.data.email,
        referralCode: referralCodeRaw,
        contractMonths: parsed.data.contractMonths
      });

      if (!referralResolution.ok) {
        return response.status(400).json({ error: referralResolution.error });
      }

      const subtotalRaw = parsed.data.firstPaymentSubtotalBeforeReferral;
      if (subtotalRaw === undefined) {
        return response.status(400).json({
          error:
            "firstPaymentSubtotalBeforeReferral is required when submitting with a referral code (estimated first payment total before referral discount)."
        });
      }

      const firstPaymentSubtotal = Math.max(0, Math.trunc(subtotalRaw));
      if (firstPaymentSubtotal < parsed.data.deposit) {
        return response.status(400).json({
          error: "Invalid first payment subtotal (must be at least the deposit amount)."
        });
      }

      const appliedDiscount = Math.min(referralResolution.discountVnd, firstPaymentSubtotal);
      referralDiscountVnd = appliedDiscount;
      const scaleNote = `contract ${parsed.data.contractMonths} mo; scale ${referralResolution.scale.toFixed(2)} vs ${referralResolution.basisMonths} mo baseline`;
      const refLine = `Referral (one-time first payment): −${appliedDiscount.toLocaleString("vi-VN")} VND (${scaleNote}; referrer contract ${referralResolution.referrer.maHd}; deposit unchanged)`;
      mergedAdditionalTerms = [mergedAdditionalTerms, refLine].filter(Boolean).join(" | ");
      referralNoteLine = `Referral: referrer ${referralResolution.referrer.email} (${referralResolution.referrer.maHd}); −${appliedDiscount} VND one-time first payment (${scaleNote}); deposit ${parsed.data.deposit} VND unchanged; new-user coins ${referralResolution.newUserCoins}; referrer coins ${referralResolution.referrerCoins}`;
      referralRewards = {
        newUserCoins: referralResolution.newUserCoins,
        referrerCoins: referralResolution.referrerCoins,
        referrerMaHd: referralResolution.referrer.maHd
      };
    }

    const donationCodeRaw = parsed.data.donationCouponCode?.trim() || "";
    const promoCodeRaw = parsed.data.promoCode?.trim() || "";
    if (donationCodeRaw && promoCodeRaw) {
      return response.status(400).json({
        error: "Use either a partnership coupon or a promo code, not both."
      });
    }
    let donationQuote: { code: string; discountVnd: number } | null = null;
    let promoQuote: { code: string; discountVnd: number } | null = null;
    if (donationCodeRaw) {
      const priced = await quoteDonationCoupon({
        code: donationCodeRaw,
        termType: "LONG_TERM",
        monthlyRentVnd: parsed.data.monthlyPrice,
        firstPaymentSubtotalVnd: parsed.data.firstPaymentSubtotalBeforeReferral ?? null,
        depositVnd: parsed.data.deposit,
        otherDiscountVnd: referralDiscountVnd
      });
      if (priced.discountVnd <= 0) {
        return response.status(400).json({
          error: "This partnership code cannot reduce the first payment further. The deposit is not discounted."
        });
      }
      donationQuote = { code: priced.code, discountVnd: priced.discountVnd };
      const couponLine = `Donation partnership coupon ${priced.code}: −${priced.discountVnd.toLocaleString("vi-VN")} VND one-time first payment (one month of rent; deposit unchanged)`;
      mergedAdditionalTerms = [mergedAdditionalTerms, couponLine].filter(Boolean).join(" | ");
    }
    if (promoCodeRaw) {
      const priced = await quoteStayPromoCode({
        code: promoCodeRaw,
        termType: "LONG_TERM",
        months: parsed.data.contractMonths,
        branchId: parsed.data.branchId,
        bedNumber: parsed.data.bedNumber,
        monthlyRentVnd: parsed.data.monthlyPrice,
        firstPaymentSubtotalVnd: parsed.data.firstPaymentSubtotalBeforeReferral ?? null,
        depositVnd: parsed.data.deposit,
        otherDiscountVnd: referralDiscountVnd
      });
      if (priced.discountVnd <= 0) {
        return response.status(400).json({
          error: "This promo code cannot reduce the first payment further. The deposit is not discounted."
        });
      }
      promoQuote = { code: priced.code, discountVnd: priced.discountVnd };
      const promoLine = `Promo code ${priced.code}: −${priced.discountVnd.toLocaleString("vi-VN")} VND one-time first payment (deposit unchanged)`;
      mergedAdditionalTerms = [mergedAdditionalTerms, promoLine].filter(Boolean).join(" | ");
    }

    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/api/public/register", parsed.data),
      duplicateMessage: "This registration was just submitted. Please wait a few seconds before trying again.",
      cooldownMs: 15000,
      action: async () => {
        const {
          parkingOptionId: _parkingOptionIdIgnored,
          referralCode: _referralIgnored,
          firstPaymentSubtotalBeforeReferral: _fpSubtotalIgnored,
          donationCouponCode: _donationCouponIgnored,
          promoCode: _promoCodeIgnored,
          ...registrationFields
        } = parsed.data;
        void _parkingOptionIdIgnored;
        void _referralIgnored;
        void _fpSubtotalIgnored;
        void _donationCouponIgnored;
        void _promoCodeIgnored;

        const pendingId = randomUUID();
        const file = await readContractApprovals();
        const duplicate = file.approvals.find(
          (entry) =>
            entry.status === "pending" &&
            entry.type === "registration" &&
            String(entry.registration?.email ?? "").trim().toLowerCase() === parsed.data.email.trim().toLowerCase()
        );
        if (duplicate) {
          return { contractCode: duplicate.id, pendingApproval: true };
        }

        let donationCoupon: { code: string; discountVnd: number } | null = null;
        if (donationQuote) {
          const redeemed = await redeemDonationCoupon({
            code: donationQuote.code,
            termType: "LONG_TERM",
            email: parsed.data.email,
            redemptionRef: pendingId,
            monthlyRentVnd: parsed.data.monthlyPrice,
            firstPaymentSubtotalVnd: parsed.data.firstPaymentSubtotalBeforeReferral ?? null,
            depositVnd: parsed.data.deposit,
            otherDiscountVnd: referralDiscountVnd
          });
          donationCoupon = { code: redeemed.code, discountVnd: redeemed.discountVnd };
        }

        let stayPromo: { code: string; discountVnd: number } | null = null;
        if (promoQuote) {
          const redeemed = await redeemStayPromoCode({
            code: promoQuote.code,
            termType: "LONG_TERM",
            email: parsed.data.email,
            redemptionRef: pendingId,
            months: parsed.data.contractMonths,
            branchId: parsed.data.branchId,
            bedNumber: parsed.data.bedNumber,
            monthlyRentVnd: parsed.data.monthlyPrice,
            firstPaymentSubtotalVnd: parsed.data.firstPaymentSubtotalBeforeReferral ?? null,
            depositVnd: parsed.data.deposit,
            otherDiscountVnd: referralDiscountVnd
          });
          stayPromo = { code: redeemed.code, discountVnd: redeemed.discountVnd };
        }

        const pending: PendingContractApproval = {
          id: pendingId,
          type: "registration",
          status: "pending",
          submittedAt: new Date().toISOString(),
          clientSignatureDataUrl: parsed.data.clientSignatureDataUrl,
          clientSignatureTimestamp: parsed.data.clientSignatureTimestamp,
          referralRewards,
          donationCoupon,
          stayPromo,
          registration: {
            ...registrationFields,
            additionalTerms: mergedAdditionalTerms || undefined,
            referralNoteLine,
            cleaningOptOutFeeVnd: configuredCleaningFeeVnd,
            parkingFeeVnd,
            parkingPlanSummary,
            idScanUrl: parsed.data.idScanUrl,
            motorbikePlate: parsed.data.motorbikePlate,
            clientSignatureDataUrl: parsed.data.clientSignatureDataUrl,
            clientSignatureTimestamp: parsed.data.clientSignatureTimestamp
          }
        };
        try {
          file.approvals.unshift(pending);
          await writeContractApprovals(file);
        } catch (error) {
          if (donationCoupon) {
            await releaseDonationCoupon({ code: donationCoupon.code, redemptionRef: pendingId });
          }
          if (stayPromo) {
            await releaseStayPromoCode({ code: stayPromo.code, redemptionRef: pendingId });
          }
          throw error;
        }

        return {
          contractCode: pending.id,
          pendingApproval: true
        };
      }
    });

    return response.json({
      ok: true,
      contractCode: result.contractCode,
      pendingApproval: result.pendingApproval
    });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 500).json({
      error: error instanceof Error ? error.message : "Unable to submit registration"
    });
  }
});

app.get("/manager/clients/transfer/availability", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  const email = String(request.query.email ?? "").trim().toLowerCase();
  const branchIdRaw = String(request.query.branchId ?? "").trim().toUpperCase();
  const branchId = branchIdRaw.includes("7") ? "D7" : branchIdRaw.includes("2") ? "D2" : "";

  if (!email || (branchId !== "D2" && branchId !== "D7")) {
    return response.status(400).json({ error: "client email and branchId (D2 or D7) are required." });
  }

  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin"], "Only owners can transfer clients.");
    const availability = await getResidentTransferBedOptions({ email, branchId });
    return response.json(availability);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to load transfer bed availability."
    });
  }
});

app.post("/manager/clients/transfer", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      clientEmail: z.string().email(),
      newBranchId: z.enum(["D2", "D7"]),
      newBedNumber: z.number().int().positive()
    })
    .safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid manager transfer payload." });
  }

  try {
    await requirePortalRole(parsed.data.actorEmail, ["owner", "app_admin"], "Only owners can transfer clients.");
    const clientEmail = parsed.data.clientEmail.trim().toLowerCase();

    const file = await readContractApprovals();
    if (hasPendingContractApprovalForEmail(file.approvals, clientEmail)) {
      return response.status(400).json({
        error:
          "This resident already has a pending contract extension or transfer. Resolve it in Pending contract approvals first."
      });
    }

    await runWithWriteGuard({
      key: createWriteGuardKey("/manager/clients/transfer", parsed.data),
      duplicateMessage: "This transfer was just submitted. Please wait a few seconds.",
      cooldownMs: 15000,
      action: async () => {
        await executeClientContractTransfer({
          email: clientEmail,
          newBranchId: parsed.data.newBranchId,
          newBedNumber: parsed.data.newBedNumber,
          ownerApprovedBy: parsed.data.actorEmail
        });
      }
    });

    await syncClientsFromSheet();
    return response.json({ ok: true });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 500).json({
      error: error instanceof Error ? error.message : "Unable to transfer client."
    });
  }
});

app.get("/manager/contract-approvals", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin", "manager"], "Only staff can view contract approvals.");
    const file = await readContractApprovals();
    const visible = file.approvals.filter((a) => a.status === "pending" || a.status === "rejected");
    const approvals = await Promise.all(visible.map((a) => enrichPublicApprovalSummary(a)));
    return response.json({
      approvals
    });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load contract approvals" });
  }
});

app.post("/manager/contract-approvals/:id/update-registration-discount", async (request, response) => {
  const parsed = z.object({
    actorEmail: z.string().email(),
    discountVnd: z.coerce.number().int().min(0)
  }).safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid registration discount payload." });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["owner", "app_admin", "manager"],
      "Only staff can edit a pending registration discount."
    );
    const file = await readContractApprovals();
    const item = file.approvals.find((entry) => entry.id === request.params.id);
    if (!item || item.type !== "registration" || item.status !== "pending" || !item.registration) {
      return response.status(404).json({ error: "Pending registration not found." });
    }

    const registration = item.registration;
    const currentPrice = Math.max(0, Math.trunc(Number(registration.monthlyPrice) || 0));
    const baseMonthlyPrice = Math.max(
      0,
      Math.trunc(Number(registration.baseMonthlyPriceVnd) || currentPrice + (Number(registration.staffDiscountVnd) || 0))
    );
    const discountVnd = Math.min(parsed.data.discountVnd, baseMonthlyPrice);
    const adjustedMonthlyPrice = baseMonthlyPrice - discountVnd;

    registration.baseMonthlyPriceVnd = baseMonthlyPrice;
    registration.staffDiscountVnd = discountVnd;
    registration.monthlyPrice = adjustedMonthlyPrice;
    registration.staffDiscountEditedBy = parsed.data.actorEmail.trim().toLowerCase();
    registration.staffDiscountEditedAt = new Date().toISOString();
    const discountTermPrefix = "Staff-approved monthly discount:";
    const existingTerms = String(registration.additionalTerms ?? "")
      .split(" | ")
      .filter((term) => !term.trim().startsWith(discountTermPrefix));
    if (discountVnd > 0) {
      existingTerms.push(
        `${discountTermPrefix} −${discountVnd.toLocaleString("vi-VN")} VND/month; adjusted monthly price ${adjustedMonthlyPrice.toLocaleString("vi-VN")} VND`
      );
    }
    registration.additionalTerms = existingTerms.filter(Boolean).join(" | ") || undefined;

    await writeContractApprovals(file);
    return response.json({ ok: true, approval: await enrichPublicApprovalSummary(item) });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to update the registration discount."
    });
  }
});

app.post("/manager/contract-approvals/:id/update-extension", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email(),
      proposedChanges: extensionTermsPatchSchema
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid extension update payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["owner", "app_admin", "manager"],
      "Only staff can edit extension terms."
    );
    const file = await readContractApprovals();
    const item = file.approvals.find((entry) => entry.id === request.params.id);
    if (!item || item.type !== "extension" || item.status !== "pending") {
      return response.status(404).json({ error: "Pending extension not found." });
    }

    const email = pendingApprovalEmail(item);
    const { baseline, proposed: currentProposed } = getExtensionBaselineAndProposed(item);
    const proposed = mergeExtensionTermsSnapshot(
      mergeExtensionTermsSnapshot(baseline, currentProposed),
      parsed.data.proposedChanges
    );
    await validateExtensionBedIfChanged({ email, baseline, proposed });

    const now = new Date().toISOString();
    item.extension!.proposed = proposed;
    item.extension!.branchId = proposed.branchId ?? item.extension!.branchId;
    item.extension!.bedNumber = proposed.bedNumber ?? item.extension!.bedNumber;
    item.extension!.negotiation = {
      residentAgreedAt: undefined,
      staffAgreedAt: undefined,
      staffAgreedBy: undefined,
      lastEditedBy: "staff",
      lastEditedAt: now
    };
    await writeContractApprovals(file);
    const summary = await enrichPublicApprovalSummary(item);
    return response.json({ ok: true, approval: summary });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to update extension terms."
    });
  }
});

app.post("/manager/contract-approvals/:id/agree-staff", async (request, response) => {
  const parsed = z
    .object({
      actorEmail: z.string().email()
    })
    .safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Invalid staff agreement payload" });
  }

  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["owner", "app_admin", "manager"],
      "Only staff can agree to extension terms."
    );
    const file = await readContractApprovals();
    const item = file.approvals.find((entry) => entry.id === request.params.id);
    if (!item || item.type !== "extension" || item.status !== "pending") {
      return response.status(404).json({ error: "Pending extension not found." });
    }

    const now = new Date().toISOString();
    item.extension!.negotiation = {
      ...item.extension!.negotiation,
      staffAgreedAt: now,
      staffAgreedBy: parsed.data.actorEmail.trim().toLowerCase(),
      lastEditedBy: item.extension!.negotiation?.lastEditedBy,
      lastEditedAt: item.extension!.negotiation?.lastEditedAt
    };
    await writeContractApprovals(file);
    return response.json({
      ok: true,
      bothAgreed: extensionNegotiationBothAgreed(item.extension!.negotiation)
    });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 500).json({
      error: error instanceof Error ? error.message : "Unable to record staff agreement."
    });
  }
});

app.post("/manager/contract-approvals/:id/reject", async (request, response) => {
  const parsed = z.object({
    actorEmail: z.string().email(),
    reason: z.string().trim().optional()
  }).safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid approval rejection payload" });

  try {
    await requirePortalRole(parsed.data.actorEmail, ["owner", "app_admin"], "Only owners can reject contract approvals.");
    const file = await readContractApprovals();
    const item = file.approvals.find((entry) => entry.id === request.params.id);
    if (!item) return response.status(404).json({ error: "Approval request not found" });
    if (item.status !== "pending") return response.status(400).json({ error: "This approval request has already been reviewed" });
    if (item.donationCoupon?.code) {
      await releaseDonationCoupon({ code: item.donationCoupon.code, redemptionRef: item.id });
    }
    if (item.stayPromo?.code) {
      await releaseStayPromoCode({ code: item.stayPromo.code, redemptionRef: item.id });
    }
    item.status = "rejected";
    item.reviewedAt = new Date().toISOString();
    item.reviewedBy = parsed.data.actorEmail.trim().toLowerCase();
    item.rejectionReason = parsed.data.reason ?? "";
    await writeContractApprovals(file);
    return response.json({ ok: true });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 500).json({
      error: error instanceof Error ? error.message : "Unable to reject contract approval"
    });
  }
});

app.post("/manager/contract-approvals/:id/approve", async (request, response) => {
  const parsed = z.object({
    actorEmail: z.string().email()
  }).safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Invalid approval payload" });

  try {
    // #region agent log
    fetch('http://127.0.0.1:7334/ingest/99499d10-2452-43bb-b244-1ba866840dd1',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c6061d'},body:JSON.stringify({sessionId:'c6061d',runId:'pre-fix',hypothesisId:'H3',location:'api/src/index.ts:approve-entry',message:'approve endpoint entered',data:{approvalId:String(request.params.id??'')},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    await requirePortalRole(parsed.data.actorEmail, ["owner", "app_admin"], "Only owners can approve contract approvals.");
    const file = await readContractApprovals();
    const item = file.approvals.find((entry) => entry.id === request.params.id);
    if (!item) return response.status(404).json({ error: "Approval request not found" });
    if (item.status !== "pending") return response.status(400).json({ error: "This approval request has already been reviewed" });

    const approvedAt = new Date().toISOString();
    if (item.type === "registration") {
      const registration = item.registration;
      if (!registration) throw new Error("Pending registration payload is missing.");
      const email = String(registration.email ?? "").trim().toLowerCase();
      const emailExists = await anyClientRowExistsForEmail(email);
      // #region agent log
      fetch('http://127.0.0.1:7334/ingest/99499d10-2452-43bb-b244-1ba866840dd1',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c6061d'},body:JSON.stringify({sessionId:'c6061d',runId:'pre-fix',hypothesisId:'H1',location:'api/src/index.ts:approve-email-exists',message:'registration email existence check',data:{approvalId:item.id,emailExists,itemStatus:item.status},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      if (emailExists) {
        // Prior approve often wrote the Google Sheet row then failed before status update.
        // If the live row matches this pending request, close the queue item instead of
        // leaving it stuck on "pending" forever.
        const existing = await getActiveClientByEmail(email);
        const pendingBed = String(registration.bedNumber ?? "").replace(/[^0-9]/g, "");
        const existingBed = String(existing?.[CLIENT_BED_COLUMN] ?? "").replace(/[^0-9]/g, "");
        const pendingName = String(registration.fullName ?? "").trim().toLowerCase();
        const existingName = String(existing?.["Tên"] ?? existing?.name ?? "").trim().toLowerCase();
        const samePerson =
          Boolean(existing) &&
          pendingBed.length > 0 &&
          pendingBed === existingBed &&
          (pendingName.length === 0 ||
            existingName.length === 0 ||
            pendingName === existingName ||
            pendingName.includes(existingName) ||
            existingName.includes(pendingName));
        // #region agent log
        fetch('http://127.0.0.1:7334/ingest/99499d10-2452-43bb-b244-1ba866840dd1',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c6061d'},body:JSON.stringify({sessionId:'c6061d',runId:'pre-fix',hypothesisId:'H1',location:'api/src/index.ts:approve-reconcile-check',message:'email exists reconcile decision',data:{approvalId:item.id,samePerson,pendingBed,existingBed,hasExisting:Boolean(existing)},timestamp:Date.now()})}).catch(()=>{});
        // #endregion
        if (samePerson) {
          item.status = "approved";
          item.reviewedAt = approvedAt;
          item.reviewedBy = parsed.data.actorEmail.trim().toLowerCase();
          item.reviewNote =
            "Already on the client sheet for this email/bed — marked approved after a prior partial approve.";
          await writeContractApprovals(file);
          // #region agent log
          fetch('http://127.0.0.1:7334/ingest/99499d10-2452-43bb-b244-1ba866840dd1',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c6061d'},body:JSON.stringify({sessionId:'c6061d',runId:'pre-fix',hypothesisId:'H1',location:'api/src/index.ts:approve-reconciled',message:'reconciled stuck pending to approved',data:{approvalId:item.id},timestamp:Date.now()})}).catch(()=>{});
          // #endregion
          return response.json({ ok: true, alreadyApplied: true });
        }
        throw new Error(
          "This email already has a registration record. Reject this pending request or review the existing contract."
        );
      }
      const result = await submitPublicRegistration({
        ...(registration as any),
        clientSignatureDataUrl: item.clientSignatureDataUrl,
        clientSignatureTimestamp: item.clientSignatureTimestamp,
        ownerApprovedBy: parsed.data.actorEmail.trim().toLowerCase(),
        ownerApprovedAt: approvedAt
      });
      // Persist approved status immediately after sheet write so a later referral/opt-out
      // failure cannot leave the request stuck as pending.
      item.status = "approved";
      item.reviewedAt = approvedAt;
      item.reviewedBy = parsed.data.actorEmail.trim().toLowerCase();
      await writeContractApprovals(file);

      if (registration.contractCleaningOptOut) {
        await upsertContractCleaningOptOut({
          email,
          branchId: registration.branchId,
          contractCode: result.contractCode,
          contractStartDate: registration.contractStartDate,
          contractEndDate: registration.contractEndDate,
          cleaningFeeVnd: registration.cleaningOptOutFeeVnd ?? 100000
        });
      }
      const rewards = item.referralRewards;
      if (rewards && (rewards.newUserCoins > 0 || rewards.referrerCoins > 0)) {
        await applyReferralRegistrationRewards({
          newUserMaHd: result.contractCode,
          newUserCoins: rewards.newUserCoins,
          referrerMaHd: rewards.referrerMaHd,
          referrerCoins: rewards.referrerCoins
        });
      }
      return response.json({ ok: true });
    } else if (item.type === "transfer") {
      const transfer = item.transfer;
      if (!transfer) throw new Error("Pending transfer payload is missing.");
      await executeClientContractTransfer({
        email: transfer.email,
        newBranchId: transfer.newBranchId as "D2" | "D7",
        newBedNumber: transfer.newBedNumber,
        ownerApprovedBy: parsed.data.actorEmail,
        clientSignatureDataUrl: item.clientSignatureDataUrl,
        clientSignatureTimestamp: item.clientSignatureTimestamp
      });
    } else {
      const extension = item.extension;
      if (!extension) throw new Error("Pending extension payload is missing.");
      if (!extensionReadyForApproval(item)) {
        return response.status(400).json({
          error:
            "Both the resident and staff must agree to the extension terms before the contract can be sent. Use Agree on both sides after any edits."
        });
      }
      const active = await getActiveClientByEmail(extension.email);
      if (!active) throw new Error("Could not find an active client record to extend.");
      const { baseline, proposed } = getExtensionBaselineAndProposed(item);
      const effectiveProposed = mergeExtensionTermsSnapshot(baseline, proposed);
      const branchId = normalizeClientBranch(
        String(effectiveProposed.branchId ?? active[CLIENT_BRANCH_COLUMN] ?? "")
      ) as "D2" | "D7";
      const bedNumber = Number.parseInt(
        String(effectiveProposed.bedNumber ?? active[CLIENT_BED_COLUMN] ?? "").replace(/[^0-9]/g, ""),
        10
      );
      let listPricing: { listMonthlyPriceVnd: number } | undefined;
      if (bedNumber > 0 && effectiveProposed.monthlyRentVnd == null) {
        const { monthlyPrice } = await resolveLongTermListPriceForBed(branchId, bedNumber);
        if (monthlyPrice > 0) {
          listPricing = { listMonthlyPriceVnd: monthlyPrice };
        }
      }
      const term =
        extension.extensionMonths != null && extension.extensionMonths > 0
          ? { extensionMonths: extension.extensionMonths }
          : extension.newContractEndDate?.trim().length
            ? { newContractEndDate: extension.newContractEndDate.trim() }
            : { extensionMonths: extension.extensionMonths };
      await extendClientContract(
        extension.email,
        term,
        listPricing,
        {
          clientSignatureDataUrl: item.clientSignatureDataUrl,
          clientSignatureTimestamp: item.clientSignatureTimestamp,
          ownerApprovedBy: parsed.data.actorEmail.trim().toLowerCase(),
          ownerApprovedAt: approvedAt,
          approvalId: item.id,
          birthMonthBonus:
            typeof extension.birthMonthBonus === "boolean"
              ? extension.birthMonthBonus
              : undefined
        },
        effectiveProposed
      );
    }

    item.status = "approved";
    item.reviewedAt = approvedAt;
    item.reviewedBy = parsed.data.actorEmail.trim().toLowerCase();
    try {
      await writeContractApprovals(file);
      // #region agent log
      fetch('http://127.0.0.1:7334/ingest/99499d10-2452-43bb-b244-1ba866840dd1',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c6061d'},body:JSON.stringify({sessionId:'c6061d',runId:'pre-fix',hypothesisId:'H2',location:'api/src/index.ts:approve-write-ok',message:'writeContractApprovals succeeded',data:{approvalId:item.id,status:item.status},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
    } catch (writeErr) {
      // #region agent log
      fetch('http://127.0.0.1:7334/ingest/99499d10-2452-43bb-b244-1ba866840dd1',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c6061d'},body:JSON.stringify({sessionId:'c6061d',runId:'pre-fix',hypothesisId:'H2',location:'api/src/index.ts:approve-write-fail',message:'writeContractApprovals failed',data:{approvalId:item.id,error:writeErr instanceof Error?writeErr.message:String(writeErr)},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      throw writeErr;
    }
    // #region agent log
    {
      const verify = await readContractApprovals();
      const verifyItem = verify.approvals.find((entry) => entry.id === item.id);
      fetch('http://127.0.0.1:7334/ingest/99499d10-2452-43bb-b244-1ba866840dd1',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c6061d'},body:JSON.stringify({sessionId:'c6061d',runId:'pre-fix',hypothesisId:'H5',location:'api/src/index.ts:approve-verify-read',message:'post-write status verification',data:{approvalId:item.id,writtenStatus:item.status,rereadStatus:verifyItem?.status??null},timestamp:Date.now()})}).catch(()=>{});
    }
    // #endregion
    return response.json({ ok: true });
  } catch (error) {
    // #region agent log
    fetch('http://127.0.0.1:7334/ingest/99499d10-2452-43bb-b244-1ba866840dd1',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c6061d'},body:JSON.stringify({sessionId:'c6061d',runId:'pre-fix',hypothesisId:'H4',location:'api/src/index.ts:approve-catch',message:'approve endpoint threw',data:{approvalId:String(request.params.id??''),error:error instanceof Error?error.message:String(error)},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 500).json({
      error: error instanceof Error ? error.message : "Unable to approve contract"
    });
  }
});

// ─── Unified Pricing (long-term + short-term beds & discounts) ───────────────

// Public: enabled long-term discounts + branch pricing settings for the registration form
app.get("/api/public/pricing-discounts", async (request, response) => {
  try {
    const emailRaw = String(request.query.email ?? "").trim().toLowerCase();
    let priorResidentContract = false;
    if (emailRaw) {
      const emailCheck = z.string().email().safeParse(emailRaw);
      if (emailCheck.success) {
        priorResidentContract = await anyClientRowExistsForEmail(emailRaw);
      }
    }
    const [discountsAll, branchSettings] = await Promise.all([
      getDiscounts("long_term", true),
      getAllBranchPricingSettings()
    ]);
    const discounts = priorResidentContract
      ? discountsAll.filter((d) => !d.firstContractOnly)
      : discountsAll;
    return response.json({ discounts, branchSettings, priorResidentContract });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to load discounts" });
  }
});

// Manager: full pricing data (all bed overrides + all discounts)
app.get("/manager/pricing", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const [bedOverrides, discounts, branchSettings, parkingOverrides, parkingTiers] = await Promise.all([
      getBedOverrides(),
      getDiscounts(),
      getAllBranchPricingSettings(),
      getBedParkingFeeOverrides(),
      listParkingPricingTiers()
    ]);
    return response.json({ bedOverrides, discounts, branchSettings, parkingOverrides, parkingTiers });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load pricing" });
  }
});

app.get("/manager/referral-program", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const settings = await getReferralProgramSettings();
    return response.json(settings);
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load referral settings" });
  }
});

app.put("/manager/referral-program", async (request, response) => {
  const body = request.body as { actorEmail?: string; settings?: Partial<ReferralProgramSettings> };
  try {
    const settings = await updateReferralProgramSettings({
      actorEmail: String(body.actorEmail ?? ""),
      settings: body.settings ?? {}
    });
    return response.json({ ok: true, settings });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to save referral settings" });
  }
});

// Owner: upsert branch pricing settings (cleaning opt-out fee, parking fee)
app.put("/manager/pricing/branch-settings", async (request, response) => {
  const body = request.body as Record<string, unknown>;
  const actorEmail = String(body.actorEmail ?? "");
  const { branchId, cleaningOptOutFeeVnd, parkingFeeVnd } = body as {
    branchId: string; cleaningOptOutFeeVnd?: number; parkingFeeVnd?: number;
  };
  try {
    if (!branchId) return response.status(400).json({ error: "branchId is required" });
    const row = await upsertBranchPricingSettings(actorEmail, { branchId, cleaningOptOutFeeVnd, parkingFeeVnd });
    return response.json({ ok: true, row });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to save settings" });
  }
});

// Owner: upsert per-bed parking fee override
app.put("/manager/pricing/parking-beds", async (request, response) => {
  const body = request.body as Record<string, unknown>;
  const actorEmail = String(body.actorEmail ?? "");
  const { branchId, bedNumber, parkingFeeVnd } = body as { branchId: string; bedNumber: number; parkingFeeVnd: number };
  try {
    if (!branchId || typeof bedNumber !== "number") return response.status(400).json({ error: "branchId and bedNumber are required" });
    const row = await upsertBedParkingFeeOverride(actorEmail, { branchId, bedNumber, parkingFeeVnd });
    return response.json({ ok: true, row });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to save parking fee" });
  }
});

// Owner: delete per-bed parking fee override
app.delete("/manager/pricing/parking-beds", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  const { branchId, bedNumber } = request.query as { branchId: string; bedNumber: string };
  try {
    if (!branchId || !bedNumber) return response.status(400).json({ error: "branchId and bedNumber are required" });
    await deleteBedParkingFeeOverride(actorEmail, branchId, Number(bedNumber));
    return response.json({ ok: true });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to delete parking fee override" });
  }
});

// Manager/owner: upsert a named parking tier per branch (registration choices)
app.put("/manager/pricing/parking-tiers", async (request, response) => {
  const body = request.body as Record<string, unknown>;
  const actorEmail = String(body.actorEmail ?? "");
  const { id, branchId, labelEn, labelVi, feeVnd, sortOrder, active } = body as {
    id?: string;
    branchId: string;
    labelEn: string;
    labelVi: string;
    feeVnd: number;
    sortOrder?: number;
    active?: boolean;
  };
  try {
    if (!branchId) {
      return response.status(400).json({ error: "branchId is required" });
    }
    if (typeof feeVnd !== "number" || !Number.isFinite(feeVnd)) {
      return response.status(400).json({ error: "feeVnd is required" });
    }
    const row = await upsertParkingPricingTier(actorEmail, {
      id,
      branchId,
      labelEn: labelEn ?? "",
      labelVi: labelVi ?? "",
      feeVnd,
      sortOrder,
      active
    });
    return response.json({ ok: true, row });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to save parking tier" });
  }
});

app.delete("/manager/pricing/parking-tiers", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  const id = String(request.query.id ?? "");
  try {
    if (!id) {
      return response.status(400).json({ error: "id is required" });
    }
    await deleteParkingPricingTier(actorEmail, id);
    return response.json({ ok: true });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to delete parking tier" });
  }
});

// Owner: upsert bed price override
app.put("/manager/pricing/beds", async (request, response) => {
  const body = request.body as Record<string, unknown>;
  const actorEmail = String(body.actorEmail ?? "");
  const { branchId, bedNumber, termType, monthlyPrice, deposit, nightlyPrice } = body as {
    branchId: string; bedNumber: number; termType: TermType;
    monthlyPrice?: number | null; deposit?: number | null; nightlyPrice?: number | null;
  };
  try {
    if (!branchId || typeof bedNumber !== "number" || !termType) {
      return response.status(400).json({ error: "branchId, bedNumber, and termType are required" });
    }
    const row = await upsertBedOverride(actorEmail, { branchId, bedNumber, termType, monthlyPrice, deposit, nightlyPrice });
    return response.json({ ok: true, row });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to update bed pricing" });
  }
});

// Owner: delete bed price override
app.delete("/manager/pricing/beds", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  const { branchId, bedNumber, termType } = request.query as { branchId: string; bedNumber: string; termType: TermType };
  try {
    if (!branchId || !bedNumber || !termType) {
      return response.status(400).json({ error: "branchId, bedNumber, and termType are required" });
    }
    await deleteBedOverride(actorEmail, branchId, Number(bedNumber), termType);
    return response.json({ ok: true });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to delete bed override" });
  }
});

// Owner: upsert discount
app.put("/manager/pricing/discounts", async (request, response) => {
  const body = request.body as Record<string, unknown>;
  const actorEmail = String(body.actorEmail ?? "");
  const { discount } = body as { discount: Parameters<typeof upsertDiscount>[1] };
  try {
    if (!discount?.id || !discount?.label) {
      return response.status(400).json({ error: "discount.id and discount.label are required" });
    }
    const row = await upsertDiscount(actorEmail, discount);
    return response.json({ ok: true, row });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to save discount" });
  }
});

// Owner: delete discount
app.delete("/manager/pricing/discounts/:id", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  const discountId = request.params.id;
  try {
    if (!discountId) {
      return response.status(400).json({ error: "discount id is required" });
    }
    await deleteDiscount(actorEmail, discountId);
    return response.json({ ok: true });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to delete discount" });
  }
});

app.get("/api/public/short-term-config", async (_request, response) => {
  try {
    const config = await getShortTermConfig();
    return response.json({
      bedPricing: config.bedPricing,
      bedPricingByDate: config.bedPricingByDate,
      discounts: config.discounts,
      minimumStay: config.minimumStay,
      updatedAt: config.updatedAt
    });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to load short-term config" });
  }
});

app.get("/manager/short-term/guests", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    // Active cache excludes Hiện còn ở = -1. Past hostel guests are usually marked -1
    // after checkout (to free beds), so merge inactive rows or past stays disappear.
    const activeClients = await getManagerClients();
    let inactiveClients: Awaited<ReturnType<typeof getManagerInactiveClients>> = [];
    try {
      inactiveClients = await getManagerInactiveClients();
    } catch (inactiveError) {
      console.warn(
        "[manager/short-term/guests] inactive clients unavailable; past list may be incomplete",
        inactiveError instanceof Error ? inactiveError.message : inactiveError
      );
    }

    const byMaHd = new Map<string, (typeof activeClients)[number]>();
    for (const client of activeClients) {
      if (!isHostelShortTermContractCode(client.maHd)) continue;
      byMaHd.set(String(client.maHd).trim(), client);
    }
    for (const client of inactiveClients) {
      if (!isHostelShortTermContractCode(client.maHd)) continue;
      const maHd = String(client.maHd).trim();
      if (!byMaHd.has(maHd)) {
        byMaHd.set(maHd, client);
      }
    }

    const shortTerm = [...byMaHd.values()];
    const todayKey = businessTodayKey();
    const current = shortTerm.filter(
      (c) =>
        classifyHostelGuestStayBucket(
          {
            checkInRaw: String(c.row?.["Ngày bắt đầu hợp đồng"] ?? ""),
            checkOutRaw: String(c.row?.["Ngày hết hạn hợp đồng"] ?? ""),
            activeStay: c.activeStay
          },
          todayKey
        ) === "current"
    );
    const past = shortTerm.filter(
      (c) =>
        classifyHostelGuestStayBucket(
          {
            checkInRaw: String(c.row?.["Ngày bắt đầu hợp đồng"] ?? ""),
            checkOutRaw: String(c.row?.["Ngày hết hạn hợp đồng"] ?? ""),
            activeStay: c.activeStay
          },
          todayKey
        ) === "past"
    );
    return response.json({ current, past, total: shortTerm.length });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load guests" });
  }
});

app.get("/manager/short-term/pending-bookings", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const [all, archivedIds] = await Promise.all([readHostelBookings(), getHostelArchivedIds()]);
    const pending = all.filter(
      (b) =>
        b.status !== "canceled" &&
        b.status !== "CANCELLED" &&
        !b.mainAppImported &&
        !archivedIds.has(b.id)
    );
    return response.json({ bookings: pending });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load bookings" });
  }
});

const hostelPendingDispositionSchema = z.object({
  actorEmail: z.string().email(),
  reason: z.string().trim().optional()
});

app.post("/manager/short-term/bookings/:id/archive", async (request, response) => {
  const bookingId = String(request.params.id ?? "").trim();
  const parsed = hostelPendingDispositionSchema.safeParse(request.body);
  if (!parsed.success || !bookingId) {
    return response.status(400).json({ error: "Invalid archive payload" });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/short-term/bookings/archive", { bookingId, actorEmail: parsed.data.actorEmail }),
      duplicateMessage: "This archive action was just submitted. Please wait a few seconds.",
      action: () =>
        archiveHostelPendingBooking({
          bookingId,
          action: "archive",
          actorEmail: parsed.data.actorEmail,
          reason: parsed.data.reason
        })
    });
    await logAction({
      actorEmail: parsed.data.actorEmail,
      actorRole: "manager",
      action: "short_term.booking.archive",
      entityType: "GuestStayBooking",
      entityId: bookingId,
      details: parsed.data.reason?.trim() || ""
    });
    await dismissHostelBookingAlertsForBooking(bookingId);
    invalidateStaffSupportNotificationCache();
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to archive booking"
    });
  }
});

app.post("/manager/short-term/bookings/:id/reject", async (request, response) => {
  const bookingId = String(request.params.id ?? "").trim();
  const parsed = hostelPendingDispositionSchema.safeParse(request.body);
  if (!parsed.success || !bookingId) {
    return response.status(400).json({ error: "Invalid reject payload" });
  }
  try {
    await requirePortalRole(parsed.data.actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/short-term/bookings/reject", { bookingId, actorEmail: parsed.data.actorEmail }),
      duplicateMessage: "This reject action was just submitted. Please wait a few seconds.",
      action: () =>
        rejectHostelPendingBooking({
          bookingId,
          action: "reject",
          actorEmail: parsed.data.actorEmail,
          reason: parsed.data.reason
        })
    });
    await logAction({
      actorEmail: parsed.data.actorEmail,
      actorRole: "manager",
      action: "short_term.booking.reject",
      entityType: "GuestStayBooking",
      entityId: bookingId,
      details: [
        parsed.data.reason?.trim(),
        result.refund ? `refund=${result.refund.amountVnd}; status=${result.refund.status}` : "no_refund"
      ]
        .filter(Boolean)
        .join(" | ")
    });
    await dismissHostelBookingAlertsForBooking(bookingId);
    invalidateStaffSupportNotificationCache();
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to reject booking"
    });
  }
});

app.post("/manager/short-term/bookings/:id/confirm", async (request, response) => {
  const bookingId = request.params.id;
  const { actorEmail, branch, bed } = request.body as {
    actorEmail: string;
    branch: "D2" | "D7";
    bed: string;
  };
  if (!actorEmail || !branch || bed === undefined) {
    return response.status(400).json({ error: "actorEmail, branch, and bed are required" });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const importedIds = await readImportedIds();
    if (importedIds.has(bookingId)) return response.status(409).json({ error: "Booking already confirmed" });

    const all = await readHostelBookings();
    const booking = all.find((b) => b.id === bookingId);
    if (!booking) return response.status(404).json({ error: "Booking not found" });

    // Upsert client into Google Sheet (overwrites any auto-synced entry with confirmed branch/bed)
    await upsertPaidGuestBookingClient({
      bookingId: booking.id,
      guestEmail: booking.email,
      guestName: booking.guestName,
      guestPhone: booking.phone ?? "",
      bioSex: "",
      branchId: branch,
      bedNumber: Number(bed),
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      pricingTotal: booking.pricing.total,
      notes: `Confirmed by ${actorEmail} | Source: ${booking.source ?? "hostel site"} | Booking ID: ${booking.id}`
    });
    await purgeResidentCleaningSchedule(booking.email.trim().toLowerCase(), {
      reason: "hostel-short-term-excluded"
    });

    const normalizedEmail = booking.email.trim().toLowerCase();
    const hasExistingPassword = await hasStoredPortalPassword(normalizedEmail);
    const initialPassword = (booking.phone ?? "").replace(/\D+/g, "") || "cozoro2024";
    if (!hasExistingPassword) {
      await upsertStoredPassword(normalizedEmail, initialPassword, { mustChangePassword: true });
    }

    await addImportedId(bookingId);

    try {
      await notifyHostelBookingConfirmed({
        bookingId: booking.id,
        guestEmail: booking.email,
        guestName: booking.guestName,
        guestPhone: booking.phone ?? "",
        branchId: branch,
        bedNumber: bed,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        totalAmount: booking.pricing?.total,
        currency: "VND",
        paymentStatus: booking.paymentStatus,
        status: "CONFIRMED",
        ...(hasExistingPassword ? {} : { initialPassword }),
        actorEmail
      });
    } catch (notifyError) {
      console.error("[manager/short-term/bookings/confirm] Confirm notify failed", notifyError);
    }

    return response.json({
      ok: true,
      contractCode: `SHORTTERM-${bookingId}`,
      initialPassword: hasExistingPassword ? null : initialPassword,
      usedExistingPassword: hasExistingPassword
    });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Failed to confirm booking" });
  }
});

app.post("/manager/short-term/bookings", async (request, response) => {
  const { actorEmail, guestName, email, phone, checkIn, checkOut, branch, bed, totalAmount, paymentStatus, source, notes } = request.body as {
    actorEmail: string; guestName: string; email: string; phone: string;
    checkIn: string; checkOut: string; branch: "D2" | "D7"; bed: string;
    totalAmount: number; paymentStatus: string; source?: string; notes?: string;
  };
  if (!actorEmail || !guestName || !email || !checkIn || !checkOut || !branch || !bed) {
    return response.status(400).json({ error: "actorEmail, guestName, email, checkIn, checkOut, branch, and bed are required" });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const bookingId = `manual_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await upsertPaidGuestBookingClient({
      bookingId,
      guestEmail: email.trim().toLowerCase(),
      guestName: guestName.trim(),
      guestPhone: phone.trim(),
      bioSex: "",
      branchId: branch,
      bedNumber: Number(bed),
      checkIn,
      checkOut,
      pricingTotal: Number(totalAmount) || 0,
      notes: [
        notes?.trim(),
        `Added manually by ${actorEmail}`,
        source ? `Source: ${source}` : "",
        paymentStatus ? `Payment: ${paymentStatus}` : "",
      ].filter(Boolean).join(" | ")
    });
    await purgeResidentCleaningSchedule(email.trim().toLowerCase(), {
      reason: "hostel-short-term-excluded"
    });
    const normalizedEmail = email.trim().toLowerCase();
    const hasExistingPassword = await hasStoredPortalPassword(normalizedEmail);
    const initialPassword = phone.replace(/\D+/g, "") || "cozoro2024";
    if (!hasExistingPassword) {
      await upsertStoredPassword(normalizedEmail, initialPassword, { mustChangePassword: true });
    }
    await addImportedId(bookingId);
    return response.json({
      ok: true,
      contractCode: `SHORTTERM-${bookingId}`,
      initialPassword: hasExistingPassword ? null : initialPassword,
      usedExistingPassword: hasExistingPassword
    });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Failed to add hostel guest" });
  }
});

const stripeHostelRefundSchema = z.object({
  actorEmail: z.string().email(),
  amountVnd: z.coerce.number().int().positive().optional()
});

app.get("/manager/stripe/payments", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const payments = await listStripeHostelPayments();
    return response.json({ payments });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to load Stripe payments"
    });
  }
});

app.get("/manager/stripe/payments/:bookingId", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "");
  const bookingId = String(request.params.bookingId ?? "").trim();
  if (!bookingId) {
    return response.status(400).json({ error: "bookingId is required" });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const payment = await getStripeHostelPaymentDetail(bookingId);
    if (!payment) {
      return response.status(404).json({ error: "Stripe payment not found" });
    }
    return response.json({ payment });
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 403).json({
      error: error instanceof Error ? error.message : "Unable to load Stripe payment"
    });
  }
});

app.post("/manager/stripe/payments/:bookingId/create-receipt", async (request, response) => {
  const bookingId = String(request.params.bookingId ?? "").trim();
  const actorEmail = String((request.body as { actorEmail?: string }).actorEmail ?? "").trim();
  if (!bookingId || !actorEmail) {
    return response.status(400).json({ error: "bookingId and actorEmail are required" });
  }
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/stripe/payments/create-receipt", { bookingId, actorEmail }),
      duplicateMessage: "This Stripe receipt action was just submitted. Please wait a few seconds.",
      action: () => createHostelStripePaymentReceiptFromBooking(bookingId)
    });
    await logAction({
      actorEmail,
      actorRole: "manager",
      action: "stripe_hostel.create_receipt",
      entityType: "GuestStayBooking",
      entityId: bookingId,
      details: `created=${result.created}; amountVnd=${result.amountVnd}`
    });
    return response.status(result.created ? 201 : 200).json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to create Stripe payment receipt"
    });
  }
});

app.post("/manager/stripe/payments/:bookingId/refund", async (request, response) => {
  const bookingId = String(request.params.bookingId ?? "").trim();
  const parsed = stripeHostelRefundSchema.safeParse(request.body);
  if (!parsed.success || !bookingId) {
    return response.status(400).json({ error: "Invalid Stripe refund payload" });
  }
  try {
    await requirePortalRole(
      parsed.data.actorEmail,
      ["manager", "owner", "app_admin"],
      "Only managers and owners can issue Stripe refunds."
    );
    const result = await runWithWriteGuard({
      key: createWriteGuardKey("/manager/stripe/payments/refund", {
        bookingId,
        actorEmail: parsed.data.actorEmail,
        amountVnd: parsed.data.amountVnd ?? "full"
      }),
      duplicateMessage: "This Stripe refund was just submitted. Please wait a few seconds.",
      action: () =>
        refundStripeHostelPayment({
          bookingId,
          amountVnd: parsed.data.amountVnd,
          actorEmail: parsed.data.actorEmail
        })
    });
    await logAction({
      actorEmail: parsed.data.actorEmail,
      actorRole: "manager",
      action: "stripe_hostel.refund",
      entityType: "GuestStayBooking",
      entityId: bookingId,
      details: `refundId=${result.refundId}; amountVnd=${result.amountVnd}; status=${result.status}`
    });
    return response.json(result);
  } catch (error) {
    return response.status((error as Error & { statusCode?: number }).statusCode ?? 400).json({
      error: error instanceof Error ? error.message : "Unable to refund Stripe payment"
    });
  }
});

// ─── Contract termination & check-out ────────────────────────────────────────

app.post("/manager/terminate-contract", async (request, response) => {
  const { actorEmail, maHd, email, name, branch, bed, depositNote } = request.body as {
    actorEmail: string; maHd: string; email: string;
    name: string; branch: string; bed: string; depositNote?: string;
  };
  if (!actorEmail || !maHd || !email) {
    return response.status(400).json({ error: "actorEmail, maHd, and email are required" });
  }
  try {
    const record = await terminateContract({ actorEmail, maHd, email, name, branch, bed, depositNote });
    return response.json({ ok: true, record });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to terminate contract" });
  }
});

app.get("/manager/termination-status", async (request, response) => {
  const maHd = String(request.query.maHd ?? "");
  const actorEmail = String(request.query.actorEmail ?? "");
  if (!maHd) return response.status(400).json({ error: "maHd required" });
  try {
    await requirePortalRole(actorEmail, ["manager", "owner", "app_admin"], "Staff only.");
    const record = await getTerminationByMaHd(maHd);
    return response.json({ record: record ?? null });
  } catch (error) {
    return response.status(403).json({ error: error instanceof Error ? error.message : "Unable to load termination status" });
  }
});

const checkoutReviewApprovalInFlight = new Set<string>();

app.get("/manager/checkout-reviews", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim().toLowerCase();
  if (!actorEmail) {
    return response.status(400).json({ error: "actorEmail is required" });
  }
  try {
    const cases = await listCheckoutReviewCases(actorEmail);
    const enriched = await Promise.all(
      cases.map(async (entry) => {
        const preview = await managerGetDepositRefundPreview({ actorEmail, maHd: entry.maHd });
        if ("error" in preview && preview.error) {
          return {
            ...entry,
            financial: null,
            financialError: preview.error
          };
        }
        return {
          ...entry,
          name: entry.name === entry.email ? preview.clientName : entry.name,
          branch: entry.branch || preview.clientBranch,
          bed: entry.bed || preview.clientBed,
          financial: preview,
          financialError: undefined
        };
      })
    );
    return response.json({
      pending: enriched.filter((entry) => entry.status === "pending"),
      archived: enriched.filter((entry) => entry.status === "archived")
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load check-out reviews";
    return response.status(message.toLowerCase().includes("staff only") ? 403 : 500).json({ error: message });
  }
});

app.post("/manager/checkout-reviews/:id/approve", async (request, response) => {
  const parsed = z.object({
    actorEmail: z.string().email(),
    refundAmountVnd: z.number().int().min(0)
  }).safeParse(request.body ?? {});
  if (!parsed.success) {
    return response.status(400).json({ error: "actorEmail and a non-negative refundAmountVnd are required" });
  }

  const id = request.params.id;
  const actorEmail = parsed.data.actorEmail.trim().toLowerCase();
  if (checkoutReviewApprovalInFlight.has(id)) {
    return response.status(409).json({ error: "This check-out case is already being approved." });
  }
  checkoutReviewApprovalInFlight.add(id);
  try {
    await requirePortalRole(actorEmail, ["owner", "app_admin"], "Only owners can approve check-out cases.");
    const checkoutCase = await getCheckoutReviewCase(actorEmail, id);
    if (!checkoutCase) {
      return response.status(404).json({ error: "Check-out case not found." });
    }
    if (checkoutCase.status === "archived") {
      return response.json({ ok: true, alreadyArchived: true, record: checkoutCase });
    }
    if (checkoutCase.awaitingRedo) {
      return response.status(409).json({ error: "The resident must resubmit this check-out before approval." });
    }

    const latestCompensationNotice = [...checkoutCase.reviewNotices]
      .reverse()
      .find((notice) => notice.action === "compensation");
    const emailResult = await managerSendDepositRefundEmail({
      actorEmail,
      maHd: checkoutCase.maHd,
      refundAmountVnd: parsed.data.refundAmountVnd,
      otherDeductionNote: checkoutCase.compensationAmountVnd > 0
        ? latestCompensationNotice?.message
        : undefined
    });
    if ("error" in emailResult && emailResult.error) {
      return response.status(400).json({ error: emailResult.error });
    }
    if (!("sentTo" in emailResult) || !emailResult.sentTo) {
      return response.status(500).json({ error: "Refund email did not return a recipient." });
    }
    const emailSentTo = emailResult.sentTo;

    const archived = await archiveCheckoutReviewCase({
      actorEmail,
      id,
      refundAmountVnd: parsed.data.refundAmountVnd,
      refundEmailSentTo: emailSentTo
    });
    await logAction({
      actorEmail,
      actorRole: "owner",
      action: "checkout.review.approve",
      entityType: "CheckoutReview",
      entityId: id,
      entityLabel: checkoutCase.maHd,
      details: `refundAmountVnd=${parsed.data.refundAmountVnd}; emailSentTo=${emailSentTo}`
    });
    return response.json({ ok: true, record: archived, emailSentTo });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to approve check-out case";
    const forbidden = message.toLowerCase().includes("only owners") || message.toLowerCase().includes("permission");
    return response.status(forbidden ? 403 : 500).json({ error: message });
  } finally {
    checkoutReviewApprovalInFlight.delete(id);
  }
});

app.post("/manager/checkout-reviews/:id/notice", async (request, response) => {
  const parsed = z.object({
    actorEmail: z.string().email(),
    action: z.enum(["redo_checkout", "compensation"]),
    message: z.string().trim().min(10).max(5000),
    compensationAmountVnd: z.number().int().min(0).max(1_000_000_000).optional()
  }).superRefine((data, context) => {
    if (data.action === "compensation" && (!data.compensationAmountVnd || data.compensationAmountVnd <= 0)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["compensationAmountVnd"],
        message: "A positive compensation amount is required."
      });
    }
  }).safeParse(request.body ?? {});
  if (!parsed.success) {
    return response.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Action, owner findings, and a valid compensation amount are required."
    });
  }

  const id = request.params.id;
  if (checkoutReviewApprovalInFlight.has(id)) {
    return response.status(409).json({ error: "This check-out case is already being updated." });
  }
  checkoutReviewApprovalInFlight.add(id);
  try {
    const result = await sendCheckoutReviewNotice({
      actorEmail: parsed.data.actorEmail,
      id,
      action: parsed.data.action,
      message: parsed.data.message,
      compensationAmountVnd: parsed.data.compensationAmountVnd
    });
    await logAction({
      actorEmail: parsed.data.actorEmail.trim().toLowerCase(),
      actorRole: "owner",
      action: `checkout.review.${parsed.data.action}`,
      entityType: "CheckoutReview",
      entityId: id,
      entityLabel: result.record.maHd,
      details: `emailSentTo=${result.emailSentTo}; compensationAmountVnd=${parsed.data.compensationAmountVnd ?? 0}; message=${parsed.data.message}`
    });
    return response.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to send check-out review notice";
    const forbidden = message.toLowerCase().includes("only owners") || message.toLowerCase().includes("permission");
    return response.status(forbidden ? 403 : 400).json({ error: message });
  } finally {
    checkoutReviewApprovalInFlight.delete(id);
  }
});

app.get("/manager/deposit-refund-preview", async (request, response) => {
  const actorEmail = String(request.query.actorEmail ?? "").trim();
  const maHd = String(request.query.maHd ?? "").trim();
  if (!actorEmail || !maHd) {
    return response.status(400).json({ error: "actorEmail and maHd are required" });
  }
  try {
    const result = await managerGetDepositRefundPreview({ actorEmail, maHd });
    if ("error" in result && result.error) {
      return response.status(400).json({ error: result.error });
    }
    return response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to load deposit refund preview";
    const forbidden = msg.toLowerCase().includes("staff only") || msg.toLowerCase().includes("permission");
    return response.status(forbidden ? 403 : 500).json({ error: msg });
  }
});

app.post("/manager/deposit-refund-email", async (request, response) => {
  const actorEmail = String(request.body?.actorEmail ?? "").trim();
  const maHd = String(request.body?.maHd ?? "").trim();
  const refundAmountVnd = Number(request.body?.refundAmountVnd);
  if (!actorEmail || !maHd) {
    return response.status(400).json({ error: "actorEmail and maHd are required" });
  }
  try {
    const result = await managerSendDepositRefundEmail({ actorEmail, maHd, refundAmountVnd });
    if ("error" in result && result.error) {
      return response.status(400).json({ error: result.error });
    }
    return response.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to send deposit refund email";
    const forbidden = msg.toLowerCase().includes("staff only") || msg.toLowerCase().includes("permission");
    return response.status(forbidden ? 403 : 500).json({ error: msg });
  }
});

app.get("/client/termination-status", async (request, response) => {
  const email = String(request.query.email ?? "");
  if (!email) return response.status(400).json({ error: "email required" });
  try {
    const record = await getTerminationByEmail(email);
    return response.json({ record: record ?? null });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to load termination status" });
  }
});

app.get("/client/checkout-context", async (request, response) => {
  const email = String(request.query.email ?? "").trim().toLowerCase();
  if (!email) return response.status(400).json({ error: "email required" });
  try {
    const ctx = await getCheckoutContext(email);
    return response.json(ctx);
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to load checkout context" });
  }
});

app.post("/client/checkout/upload-photo", express.raw({ type: "*/*", limit: "15mb" }), async (request, response) => {
  const email = String(request.query.email ?? "");
  const maHd = String(request.query.maHd ?? "");
  const originalName = String(request.query.filename ?? "photo.jpg");
  const step = String(request.query.step ?? "").trim();
  if (!email || !maHd) return response.status(400).json({ error: "email and maHd required" });
  try {
    const allowed = await verifyCheckoutPhotoAccess(email.trim().toLowerCase(), maHd);
    if (!allowed) {
      return response.status(403).json({ error: "Check-out is not available for this account or contract." });
    }
    const photosDir = await ensureCheckoutPhotosDir();
    const ext = path.extname(originalName) || ".jpg";
    const safeMa = maHd.replace(/[^a-zA-Z0-9-]/g, "_");
    const stepPart = step && /^[1-4]$/.test(step) ? `-step${step}` : "";
    const fileName = `checkout-${safeMa}${stepPart}-${randomUUID()}${ext}`;
    const filePath = path.join(photosDir, fileName);
    await new Promise<void>((resolve, reject) => {
      const ws = createWriteStream(filePath);
      ws.on("finish", resolve);
      ws.on("error", reject);
      ws.end(request.body as Buffer);
    });
    return response.json({ ok: true, fileName });
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Upload failed" });
  }
});

app.post("/client/checkout", express.json(), async (request, response) => {
  const { email, maHd, steps, photos, source } = request.body as {
    email: string;
    maHd: string;
    steps: {
      luggage: boolean;
      bedding: boolean;
      keys: boolean;
      photoNote: string;
      optionalStepPhotos?: Record<string, string[]>;
    };
    photos: string[];
    source?: "termination" | "contract_due" | "resident";
  };
  if (!email || !maHd) return response.status(400).json({ error: "email and maHd required" });
  try {
    const ctx = await getCheckoutContext(String(email).trim().toLowerCase());
    if (!ctx.eligible || ctx.completed || !ctx.maHd || ctx.maHd !== String(maHd).trim()) {
      return response.status(403).json({ error: "Check-out is not available for this account." });
    }
    const resolvedSource = source ?? ctx.kind ?? "termination";
    if (resolvedSource !== ctx.kind) {
      return response.status(400).json({ error: "Checkout source does not match your eligibility." });
    }
    const record = await submitCheckOut({
      email,
      maHd,
      steps: steps ?? { luggage: false, bedding: false, keys: false, photoNote: "" },
      photos: photos ?? [],
      source: resolvedSource
    });
    await purgeResidentCleaningSchedule(String(email).trim().toLowerCase(), {
      reason: `checkout:${resolvedSource}:${maHd}`
    }).catch((error) => {
      console.warn(
        `[cleaning-purge] checkout failed for ${email}:`,
        error instanceof Error ? error.message : error
      );
    });
    const optional = steps?.optionalStepPhotos ?? {};
    const allLocals = [
      ...Object.values(optional).flat(),
      ...(photos ?? [])
    ].filter(Boolean);
    const quyTrinh = JSON.stringify(
      {
        luggage: Boolean(steps?.luggage),
        bedding: Boolean(steps?.bedding),
        keys: Boolean(steps?.keys),
        photoNote: String(steps?.photoNote ?? ""),
        optionalStepPhotos: optional,
        finalPhotos: photos ?? []
      },
      null,
      0
    );
    try {
      await appendCheckoutSheetRow({
        user: ctx.name ?? "",
        email: String(email).trim().toLowerCase(),
        maHd: String(maHd).trim(),
        name: ctx.name ?? "",
        dateTimeCheckout: record.submittedAt,
        quyTrinh,
        photosLocalPaths: allLocals.join("; "),
        branch: ctx.branch ?? "",
        bed: ctx.bed ?? "",
        source: resolvedSource
      });
    } catch (sheetErr) {
      console.error("[checkout] Google Sheet append failed:", sheetErr);
    }
    return response.json({ ok: true, record });
  } catch (error) {
    return response.status(400).json({ error: error instanceof Error ? error.message : "Unable to submit check-out" });
  }
});

app.get("/checkout-photo/:filename", async (request, response) => {
  const filename = request.params.filename.replace(/[^a-zA-Z0-9._-]/g, "");
  const filePath = path.join(checkoutPhotosDirPath, filename);
  try {
    return response.sendFile(filePath);
  } catch {
    return response.status(404).json({ error: "Photo not found" });
  }
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("[Global Error Handler]", err);
  res.status(500).json({
    error: err instanceof Error ? err.message : "Internal Server Error",
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined
  });
});

// Graceful shutdown: flush any pending calendar creates before the process exits.
// tsx watch sends SIGTERM on file-save restarts; without this the flush is killed mid-write,
// leaving calendarEventId = null in the DB and causing duplicate Google Calendar events on
// every subsequent restart.
async function gracefulShutdown(signal: string) {
  console.log(`[shutdown] received ${signal} — flushing deferred cleaning calendar creates…`);
  try {
    flushDeferredCleaningCalendarCreates("shutdown");
    await getDeferredCleaningCalendarFlushChain();
    console.log("[shutdown] deferred calendar flush complete");
  } catch (err) {
    console.error("[shutdown] deferred calendar flush error:", err instanceof Error ? err.message : err);
  }
  process.exit(0);
}

process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => void gracefulShutdown("SIGINT"));

app.listen(port, "127.0.0.1", () => {
  console.log(`[AntiGravity v2] cozorohome-api listening on http://127.0.0.1:${port}`);

  if (getBranchAutomationClosedError("D2")) {
    console.log("[branch-closure] D2 automation disabled (cleaning auto-schedule, fridge drain, microwave IFTTT, reminders).");
  }

  void recoverDeferredCleaningCalendarCreates().catch((error) => {
    console.error("[cleaning-calendar] deferred recovery on startup failed", error);
  });

  startMaintenanceSyncInterval();

  void sweepCheckoutAccountDeactivations().then((result) => {
    if (result.deactivated > 0 || result.failed.length > 0) {
      console.log(
        `[checkout-deactivation] startup checked=${result.checked} deactivated=${result.deactivated} failed=${result.failed.length}`
      );
    }
  }).catch((error) => {
    console.error("[checkout-deactivation] startup failed", error);
  });
  const checkoutDeactivationTimer = setInterval(() => {
    void sweepCheckoutAccountDeactivations().then((result) => {
      if (result.deactivated > 0 || result.failed.length > 0) {
        console.log(
          `[checkout-deactivation] scheduled checked=${result.checked} deactivated=${result.deactivated} failed=${result.failed.length}`
        );
      }
    }).catch((error) => {
      console.error("[checkout-deactivation] scheduled failed", error);
    });
  }, 60 * 60 * 1000);
  checkoutDeactivationTimer.unref();

  void captureMonthlyBedOccupancy().catch((error) => {
    console.error("[bed-occupancy] startup snapshot failed", error);
  });
  const bedOccupancyTimer = setInterval(() => {
    void captureMonthlyBedOccupancy().catch((error) => {
      console.error("[bed-occupancy] scheduled snapshot failed", error);
    });
  }, 6 * 60 * 60 * 1000);
  bedOccupancyTimer.unref();

  void runCleaningHeroAwards().catch((error) => {
    console.error("[cleaning-hero] startup award run failed", error);
  });
  const cleaningHeroTimer = setInterval(() => {
    void runCleaningHeroAwards().catch((error) => {
      console.error("[cleaning-hero] scheduled award run failed", error);
    });
  }, 6 * 60 * 60 * 1000);
  cleaningHeroTimer.unref();

  void runBirthdayCoinGrants().catch((error) => {
    console.error("[birthday-coins] startup grant run failed", error);
  });
  const birthdayCoinTimer = setInterval(() => {
    void runBirthdayCoinGrants().catch((error) => {
      console.error("[birthday-coins] scheduled grant run failed", error);
    });
  }, 6 * 60 * 60 * 1000);
  birthdayCoinTimer.unref();

  void purgeOldPortalVisits().catch((error) => {
    console.error("[portal-visits] startup purge failed", error);
  });
  const portalVisitPurgeTimer = setInterval(() => {
    void purgeOldPortalVisits().catch((error) => {
      console.error("[portal-visits] scheduled purge failed", error);
    });
  }, 24 * 60 * 60 * 1000);
  portalVisitPurgeTimer.unref();

  void sweepLeftResidentCleaningSchedules().catch((error) => {
    console.error("[cleaning-left-resident-sweep] startup failed", error);
  });
  const leftResidentCleaningTimer = setInterval(() => {
    void sweepLeftResidentCleaningSchedules().catch((error) => {
      console.error("[cleaning-left-resident-sweep] scheduled failed", error);
    });
  }, 60 * 60 * 1000);
  leftResidentCleaningTimer.unref();

  void dispatchCleaningReminderPushes("startup").catch((error) => {
    console.error("[cleaning-reminder-push] startup failed", error);
  });

  const cleaningReminderTimer = setInterval(() => {
    void dispatchCleaningReminderPushes("interval").catch((error) => {
      console.error("[cleaning-reminder-push] interval failed", error);
    });
  }, cleaningReminderPushIntervalMs);

  cleaningReminderTimer.unref();

  void dispatchLaundryReminderPushes("startup").catch((error) => {
    console.error("[laundry-reminder-push] startup failed", error);
  });

  const laundryReminderTimer = setInterval(() => {
    void dispatchLaundryReminderPushes("interval").catch((error) => {
      console.error("[laundry-reminder-push] interval failed", error);
    });
  }, laundryReminderPushIntervalMs);

  laundryReminderTimer.unref();

  if (backgroundCleaningSweepEnabled) {
    if (cleaningSweepOnStartup) {
      void runOverdueCleaningSweep("startup").catch((error) => {
        console.error("[cleaning-overdue-sweep] startup failed", error);
      });
    }

    const timer = setInterval(() => {
      void runOverdueCleaningSweep("interval").catch((error) => {
        console.error("[cleaning-overdue-sweep] interval failed", error);
      });
    }, cleaningSweepIntervalMs);

    timer.unref();
  }

  void runAutoSchedule("startup").catch((error) => {
    console.error("[cleaning-auto-schedule] startup failed", error);
  });

  const scheduleTimer = setInterval(() => {
    void runAutoSchedule("interval").catch((error) => {
      console.error("[cleaning-auto-schedule] interval failed", error);
    });
  }, autoScheduleIntervalMs);

  scheduleTimer.unref();

  void sweepForgottenCookerSessions().catch((error) => {
    console.error("[cooker-leftover-sweep] startup failed", error);
  });
  const cookerLeftoverTimer = setInterval(() => {
    void sweepForgottenCookerSessions().catch((error) => {
      console.error("[cooker-leftover-sweep] interval failed", error);
    });
  }, 2 * 60 * 1000);
  cookerLeftoverTimer.unref();

  void dispatchDonationFollowUps().then((result) => {
    if (!result.skipped && (result.sent > 0 || result.failed > 0)) {
      console.log(`[donation-follow-up] startup sent=${result.sent} failed=${result.failed}`);
    }
  }).catch((error) => {
    console.error("[donation-follow-up] startup failed", error);
  });
  const donationFollowUpTimer = setInterval(() => {
    void dispatchDonationFollowUps().then((result) => {
      if (!result.skipped && (result.sent > 0 || result.failed > 0)) {
        console.log(`[donation-follow-up] sent=${result.sent} failed=${result.failed}`);
      }
    }).catch((error) => {
      console.error("[donation-follow-up] interval failed", error);
    });
  }, 15 * 60 * 1000);
  donationFollowUpTimer.unref();

  void readAiManagerConfig()
    .then(async (config) => {
      if (!config.enabled && !envFlagAiManagerEnabled()) return;
      await ensureAiManagerAccount().catch((error) => {
        console.error("[ai-manager] account ensure failed", error);
      });
      if (config.enabled || envFlagAiManagerEnabled()) {
        void runAiManagerTick({ trigger: "startup", force: false }).catch((error) => {
          console.error("[ai-manager] startup tick failed", error);
        });
      }
    })
    .catch((error) => {
      console.error("[ai-manager] startup config failed", error);
    });

  const aiManagerTimer = setInterval(() => {
    void maybeRunScheduledAiManagerTick().catch((error) => {
      console.error("[ai-manager] scheduled tick failed", error);
    });
  }, 30 * 60 * 1000);
  aiManagerTimer.unref();

  startMetaAiKnowledgeSyncScheduler();
});

function envFlagAiManagerEnabled() {
  const raw = process.env.AI_MANAGER_ENABLED?.trim().toLowerCase();
  return raw === "1" || raw === "true" || raw === "yes";
}
