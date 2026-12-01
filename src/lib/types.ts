export interface StaffMe {
  kind: "staff";
  staffUserId: string;
  subcoId: string | null;
  role: "dispatcher" | "general_admin";
}

export interface StaffSummary {
  id: string;
  firstName: string;
  lastName: string;
  role: "dispatcher" | "general_admin";
  status: "active" | "inactive";
  subcoId: string | null;
}

export interface SubcontractorSummary {
  id: string;
  name: string;
}

export interface DriverSummary {
  id: string;
  firstName: string;
  lastName: string;
  status: "active" | "inactive";
  subcoId: string;
  approvedDeviceId: string | null;
}

export interface VehicleSummary {
  id: string;
  plate: string;
  bodyType: "van" | "truck" | "car";
  status: "active" | "out_of_service";
  subcoId: string;
}

export interface ScannerSummary {
  id: string;
  label: string;
  status: "active" | "retired";
  subcoId: string;
}

export interface PendingDeviceSummary {
  id: string;
  driverId: string;
  driverFirstName: string;
  driverLastName: string;
  requestedAt: string;
}

export interface TripSummary {
  id: string;
  state: "active" | "completed" | "force_closed";
  origin: string;
  driverId: string;
  driverName: string | null;
  vehicleId: string;
  vehiclePlate: string | null;
  startOdometer: number;
  endOdometer: number | null;
  /** The driver confirmed the reading past the app's warning (fleetly#19). Optional for an older API. */
  startOdometerOverridden?: boolean;
  endOdometerOverridden?: boolean;
  distance: number | null;
  startedAt: string;
  endedAt: string | null;
  closureReasonCode: string | null;
  /** Present once the API has scanners (fleetly#17); null when none was taken. */
  scannerId?: string | null;
  scannerLabel?: string | null;
}

/** GET /trips/stats?by=vehicle|driver (fleetly#30): totals computed by the API. */
export interface TripStats {
  id: string;
  trips: number;
  km: number;
  lastStartedAt: string;
}

export interface TripConfirmationSummary {
  phase: "opening" | "closing";
  clientTime: string;
  serverTime: string;
  locationLat: number | null;
  locationLng: number | null;
  acknowledgedDamageIds: string[];
}

export interface TripPhotoSummary {
  id: string;
  photoType: "front" | "left" | "right" | "rear";
  status: string;
  uploadedAt: string | null;
}

export interface TripDamageSummary {
  id: string;
  view: string;
  status: string;
  reportedPhase: string | null;
}

/**
 * The full damage row from GET /vehicles/:id/damage — the vehicle's
 * standing damage register, which is wider than the per-trip
 * TripDamageSummary above (that one only carries what the trip screen
 * needs).
 */
export interface DamageSummary {
  id: string;
  vehicleId: string;
  tripId: string | null;
  reportedPhase: string | null;
  status: string;
  view: string;
  positionX: number;
  positionY: number;
  reportedByRole: string;
  reportedByUserId: string;
  reportedAt: string;
}

/** GET /damage and /damage/:id: the inbox row, everything a decision needs (fleetly#25). */
export interface DamageInboxItem {
  id: string;
  vehicleId: string;
  vehiclePlate: string | null;
  tripId: string | null;
  status: "reported" | "accepted" | "dismissed" | "repaired";
  view: string;
  positionX: number;
  positionY: number;
  reportedPhase: string | null;
  reportedAt: string;
  reportedByRole: string;
  reporterName: string | null;
  reporterSubcoName: string | null;
  note: string | null;
  confirmedPhotoCount: number;
  canManage: boolean;
}

export interface TripShareSummary {
  id: string;
  subcoId: string;
  subcoName: string | null;
  grantedAt: string;
  revokedAt: string | null;
}

export interface TripAmendmentSummary {
  id: string;
  field: "start_odometer" | "end_odometer" | "closure_reason_note";
  oldValue: string | null;
  newValue: string;
  reason: string;
  createdAt: string;
}

export interface TripDetail extends TripSummary {
  confirmations: TripConfirmationSummary[];
  photos: TripPhotoSummary[];
  damage: TripDamageSummary[];
  shares: TripShareSummary[];
  amendments: TripAmendmentSummary[];
}

export interface IncidentSummary {
  id: string;
  type: "new_damage" | "breakdown";
  driverId: string;
  driverName: string | null;
  vehicleId: string;
  vehiclePlate: string | null;
  tripId: string | null;
  note: string;
  locationLat: number | null;
  locationLng: number | null;
  capturedAt: string;
}

export interface DocumentTypeSummary {
  id: string;
  subcoId: string | null;
  attachedTo: "vehicle" | "driver";
  name: string;
  alertWindowDays: number;
}

export interface RetentionPolicySummary {
  dataType: string;
  retentionDays: number;
  updatedAt: string;
}

export interface RetentionEnforcementResult {
  dataType: string;
  affected: number;
}

export interface DocumentSummary {
  id: string;
  typeId: string;
  typeName: string;
  vehicleId: string | null;
  driverId: string | null;
  status: "valid" | "expiring_soon" | "expired";
  expiryDate: string;
  uploadStatus: "pending" | "confirmed";
  uploadedAt: string | null;
}

export interface NotificationSummary {
  id: string;
  type: "incident" | "document_expiry";
  entityType: string;
  entityId: string;
  message: string;
  readAt: string | null;
  createdAt: string;
}
