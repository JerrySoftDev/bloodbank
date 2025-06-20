IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'Pr_BB_RBR_SaveBulkBloodRequest') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE Pr_BB_RBR_SaveBulkBloodRequest
END
GO

  
CREATE PROCEDURE Pr_BB_RBR_SaveBulkBloodRequest      
    @FacilityName VARCHAR(200),      
 @RequestDateFrom DATE,      
    @RequestDateTo DATE,      
    @IsVerify BIT,      
    @CreatedBy INT,      
    @BloodRequestsXml XML,      
    @Location INT   ,    
 @FacilityId INT ,    
 @reqtId INT    
AS      
BEGIN      
BEGIN TRANSACTION;      
DECLARE @OrderID int    
BEGIN TRY      
  if @reqtId =0    
  BEGIN    
   INSERT INTO dbo.BBN_h_BloodRequestHeaders       
   (      
    RequestDateFrom,    
    RequestDateTo,    
    FacilityId,      
    IsVarify,      
    CreatedDate  ,    
    CreatedBy,    
    locationId,    
    Deleted    
   )      
   VALUES      
   (      
    @RequestDateFrom,    
    @RequestDateTo,    
    @FacilityId,     
    @IsVerify,      
    GETDATE() ,    
    @CreatedBy ,    
    @Location,    
    0    
   );      
   SET @OrderID = SCOPE_IDENTITY();         
   INSERT INTO dbo.BBN_d_PublicBulkBloodRequests      
   (      
    OrderId,      
    FacilityName,    
    ComponentName,      
    BloodGroupId,      
    RhFactorId,      
    RequiredQuantity,      
    RequestRemarks,      
    ComponentId,    
    CreatedBy,      
    location,    
    Deleted    
   )      
   SELECT     
    @OrderID,    
    @FacilityName,     
    T.Request.value('(BloodComponentName)[1]', 'VARCHAR(100)'),      
    T.Request.value('(BloodGroup)[1]', 'INT'),      
    T.Request.value('(RHFactor)[1]', 'INT'),      
    T.Request.value('(RequiredQuantity)[1]', 'INT'),      
    T.Request.value('(RequestRemarks)[1]', 'VARCHAR(1000)'),     
    T.Request.value('(bloodComponentid)[1]', 'VARCHAR(30)'),     
    @CreatedBy,      
    @Location,    
    0      
   FROM @BloodRequestsXml.nodes('/BloodRequests/BloodRequest') AS T(Request);      
     END    
  ELSE    
  BEGIN    
  INSERT INTO dbo.BBN_d_PublicBulkBloodRequests      
  (      
   OrderId,      
   FacilityName,    
   ComponentName,      
   BloodGroupId,      
   RhFactorId,      
   RequiredQuantity,      
   RequestRemarks,      
   ComponentId,    
   CreatedBy,      
   location,    
   Deleted     
  )      
  SELECT      
   @reqtId,    
   @FacilityName,    
   T.Request.value('(BloodComponentName)[1]', 'VARCHAR(100)'),      
   T.Request.value('(BloodGroup)[1]', 'INT'),      
   T.Request.value('(RHFactor)[1]', 'INT'),      
   T.Request.value('(RequiredQuantity)[1]', 'INT'),      
   T.Request.value('(RequestRemarks)[1]', 'VARCHAR(1000)'),     
   T.Request.value('(bloodComponentid)[1]', 'VARCHAR(30)'),    
   @CreatedBy,    
   @Location,    
   0    
  FROM @BloodRequestsXml.nodes('/BloodRequests/BloodRequest') AS T(Request);     
  END    
COMMIT TRANSACTION;      
RETURN 1;      
END TRY      
BEGIN CATCH      
    ROLLBACK TRANSACTION;      
    THROW;       
END CATCH;      
END;      
    
    
  
  
  