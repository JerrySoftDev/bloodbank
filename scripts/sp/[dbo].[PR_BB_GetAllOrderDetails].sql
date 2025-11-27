Create PROCEDURE [dbo].[PR_BB_GetAllOrderDetails] 
@FacilityId INT
AS     
BEGIN      
    SET NOCOUNT ON;      
      
    SELECT      
  ROW_NUMBER() Over(Order By d.OrderId Desc) As SrNo,      
        o.id AS OrderId,      
        o.IACode,      
        o.RegistrationNo,      
        o.IPID,      
        o.Age,      
        o.DoctorId,      
        o.Specid,      
        o.StationId,      
        o.StationSlno,      
        o.OrderStatus,      
        o.RequestFromOutside,      
        o.TransfusionDate,      
        o.Priority,      
        o.BloodGroupId,      
        o.RHFactor,      
        o.PT,      
        o.APTT,      
        o.Hemoglobin,      
        o.PlateletCount,      
        o.ReasonForTransfusion,      
        o.ClinicalDiagnosisHistory,      
        o.PreviousTransfusionHistory,      
        o.PrevBloodGroup,      
        o.PrevRHFactor,      
        o.PrevReactionRemark,      
        o.EverPregnant,      
        o.PregnancyHistory,      
        o.LocationId,      
  IsNull(F.FacilityName,'') As PrivateFacilityName,       
  O.RequestPatientName,      
        o.Datetime AS OrderCreatedOn,      
        o.OperatorId,      
        o.groupid,      
        o.TBillFO,      
        o.Remarks,      
  0 As DegreeOfUrgency,      
  d.OrderId AS DetailOrderId,      
        d.ComponentId,      
        d.Qty,      
        d.Issued,      
        d.Deleted AS DetailDeleted,      
        d.OperatorId AS DetailOperatorId,      
        d.LocationId AS DetailLocationId,      
        d.Datetime AS DetailCreatedOn,      
        d.OrderStatus AS DetailOrderStatus,      
        d.OPBillId      
    FROM       
        dbo.o_TransfusionOrder o      
    INNER JOIN       
        dbo.d_TransfusionOrder d ON o.id = d.OrderId      
 Left JOIN       
        dbo.M_TFM_PrivateHealthFacilityCreation F ON o.RequestPrivateHealthFacilityId = F.Id      
    WHERE       
        o.Deleted = 0 AND d.Deleted = 0  and F.Id = @FacilityId 
    --ORDER BY       
    --    o.Datetime DESC, o.id DESC;      
END      