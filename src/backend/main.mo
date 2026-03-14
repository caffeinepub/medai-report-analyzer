import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import OutCall "http-outcalls/outcall";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // External storage
  include MixinStorage();

  // Enable access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile System
  public type UserProfile = {
    name : Text;
    email : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Report and Reminder Types
  type Report = {
    id : Nat;
    sessionId : Text;
    owner : Principal;
    role : Text;
    filename : Text;
    file : Storage.ExternalBlob;
    extractedText : Text;
    analysisJson : Text;
    healthScore : Int;
    uploadedAt : Int;
  };

  module Report {
    public func compareByHealthScore(r1 : Report, r2 : Report) : Order.Order {
      Int.compare(r1.healthScore, r2.healthScore);
    };

    public func compareByUploadedAt(r1 : Report, r2 : Report) : Order.Order {
      Int.compare(r1.uploadedAt, r2.uploadedAt);
    };
  };

  type Reminder = {
    id : Nat;
    sessionId : Text;
    owner : Principal;
    reminderType : Text;
    message : Text;
    createdAt : Int;
  };

  module Reminder {
    public func compareBySessionId(reminder1 : Reminder, reminder2 : Reminder) : Order.Order {
      Text.compare(reminder1.sessionId, reminder2.sessionId);
    };

    public func compareByCreatedAt(reminder1 : Reminder, reminder2 : Reminder) : Order.Order {
      Int.compare(reminder1.createdAt, reminder2.createdAt);
    };
  };

  let reports = Map.empty<Nat, Report>();
  let reminders = Map.empty<Nat, Reminder>();

  var nextReportId = 0;
  var nextReminderId = 0;

  // REPORT STORAGE FUNCTIONS
  public shared ({ caller }) func createReport(sessionId : Text, role : Text, filename : Text, file : Storage.ExternalBlob) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create reports");
    };

    let id = nextReportId;
    nextReportId += 1;

    let report : Report = {
      id;
      sessionId;
      owner = caller;
      role;
      filename;
      file;
      extractedText = "";
      analysisJson = "";
      healthScore = 0;
      uploadedAt = Time.now();
    };

    reports.add(id, report);
    id;
  };

  public shared ({ caller }) func updateReportText(reportId : Nat, extractedText : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update reports");
    };

    switch (reports.get(reportId)) {
      case (null) { Runtime.trap("Report not found") };
      case (?report) {
        if (report.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only update your own reports");
        };

        let updatedReport : Report = {
          id = report.id;
          sessionId = report.sessionId;
          owner = report.owner;
          role = report.role;
          filename = report.filename;
          file = report.file;
          extractedText;
          analysisJson = report.analysisJson;
          healthScore = report.healthScore;
          uploadedAt = report.uploadedAt;
        };
        reports.add(reportId, updatedReport);
      };
    };
  };

  public shared ({ caller }) func updateReportAnalysis(reportId : Nat, analysisJson : Text, healthScore : Int) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update reports");
    };

    switch (reports.get(reportId)) {
      case (null) { Runtime.trap("Report not found") };
      case (?report) {
        if (report.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only update your own reports");
        };

        let updatedReport : Report = {
          id = report.id;
          sessionId = report.sessionId;
          owner = report.owner;
          role = report.role;
          filename = report.filename;
          file = report.file;
          extractedText = report.extractedText;
          analysisJson;
          healthScore;
          uploadedAt = report.uploadedAt;
        };
        reports.add(reportId, updatedReport);
      };
    };
  };

  public query ({ caller }) func getReport(reportId : Nat) : async Report {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reports");
    };

    switch (reports.get(reportId)) {
      case (null) { Runtime.trap("Report not found") };
      case (?report) {
        if (report.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own reports");
        };
        report;
      };
    };
  };

  public query ({ caller }) func getSessionReports(sessionId : Text) : async [Report] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reports");
    };

    let sessionReports = List.empty<Report>();
    reports.values().forEach(
      func(r) {
        if (r.sessionId == sessionId) {
          // Only return reports owned by caller or if caller is admin
          if (r.owner == caller or AccessControl.isAdmin(accessControlState, caller)) {
            sessionReports.add(r);
          };
        };
      }
    );
    sessionReports.toArray();
  };

  // AI ANALYSIS FUNCTIONS

  public shared ({ caller }) func analyzeReport(reportId : Nat, openaiApiKey : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can analyze reports");
    };

    switch (reports.get(reportId)) {
      case (null) { Runtime.trap("Report not found") };
      case (?report) {
        if (report.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only analyze your own reports");
        };

        // In a real implementation, this would make an HTTP outcall to OpenAI
        // For now, return the stored analysis
        report.analysisJson;
      };
    };
  };

  public shared ({ caller }) func explainReport(reportId : Nat, language : Text, openaiApiKey : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get report explanations");
    };

    switch (reports.get(reportId)) {
      case (null) { Runtime.trap("Report not found") };
      case (?report) {
        if (report.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only explain your own reports");
        };

        // In a real implementation, this would make an HTTP outcall to OpenAI
        report.analysisJson;
      };
    };
  };

  public shared ({ caller }) func translateText(text : Text, targetLang : Text, googleApiKey : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can translate text");
    };

    // In a real implementation, this would make an HTTP outcall to Google Translate
    text;
  };

  // REMINDER FUNCTIONS

  public shared ({ caller }) func addReminder(sessionId : Text, reminderType : Text, message : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add reminders");
    };

    let id = nextReminderId;
    nextReminderId += 1;

    let reminder : Reminder = {
      id;
      sessionId;
      owner = caller;
      reminderType;
      message;
      createdAt = Time.now();
    };

    reminders.add(id, reminder);
    id;
  };

  public query ({ caller }) func getReminders(sessionId : Text) : async [Reminder] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reminders");
    };

    let sessionReminders = List.empty<Reminder>();
    reminders.values().forEach(
      func(r) {
        if (r.sessionId == sessionId) {
          // Only return reminders owned by caller or if caller is admin
          if (r.owner == caller or AccessControl.isAdmin(accessControlState, caller)) {
            sessionReminders.add(r);
          };
        };
      }
    );
    sessionReminders.toArray();
  };

  // Static transformation function for HTTP Outcalls
  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
