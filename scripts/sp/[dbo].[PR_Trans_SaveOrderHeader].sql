IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PR_Trans_SaveOrderHeader]') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE [dbo].[PR_Trans_SaveOrderHeader]
END
GO
CREATE PROCEDURE [dbo].[PR_Trans_SaveOrderHeader]        
    @iacode VARCHAR(10),                -- IACode - varchar(10)        
    @Regno INT,                         -- RegistrationNo - int        
    @ipid INT,                          -- IPID - int        
    @age VARCHAR(50),                   -- Age - int        
    @doctorId INT,                      -- DoctorId - int        
    @StationId INT,                     -- StationId - int        
    @ReqOutSide INT,                    -- RequestFromOutside - bit        
    @TransfusionDate DATETIME,          -- TransfusionDate - datetime        
    @Priority INT,                      -- Priority - int        
    @BloodGroupId INT,                  -- BloodGroupId - int        
    @RHFactor INT,                      -- RHFactor - int        
    @PT DECIMAL(12, 2),                 -- PT - int        
    @APTT DECIMAL(12, 2),               -- APTT - int        
    @Haemoglobin DECIMAL(12, 2),        -- Hemoglobin - numeric        
    @PlatletCount DECIMAL(12, 2),       -- PlateletCount - numeric        
    @ReasonForTransfusion VARCHAR(500), -- ReasonForTransfusion - varchar(500)        
    @ClinicalDiagnosis VARCHAR(500),    -- ClinicalDiagnosisHistory - varchar(500)        
    @PreviousTransHistory INT,          -- PreviousTransfusionHistory - bit        
    @PrevBloodGroup INT,                -- PrevBloodGroup - int        
    @PrevRHFactor INT,                  -- PrevRHFactor - int        
    @PrevReaction VARCHAR(500),         -- PrevReactionRemark - varchar(500)        
    @EverPregnant INT,                  -- EverPregnant - bit        
    @PregnancyHistory VARCHAR(500),     -- PregnancyHistory - varchar(500)        
    @operatorId INT,        
    @LocationId INT,        
    @groupid INT,        
    @TBillFO INT,        
    @OrderNo VARCHAR(50) OUTPUT,        
 @Remarks VARCHAR(500) = NULL,        
 @Specid int      
 ,@RequestPrivateHealthFacilityId INT      
 ,@RequestPatientName VARCHAR(300)      
 ,@RequestIsDobAge CHAR(1)      
 ,@RequestDateOfBirth Datetime      
 ,@RequestAge INT      
 ,@RequestAgeTypeId TINYINT      
 ,@RequestGenderId INT      
AS        
BEGIN        
    DECLARE @GenOrderId INT;        
    IF NOT EXISTS        
    (        
        SELECT 1        
        FROM dbo.S_OrderMaxID        
        WHERE TableId = 2027        
              AND type = 0        
              AND DependentId = @LocationId        
              AND hsplocationid = @LocationId        
    )        
    BEGIN        
        INSERT INTO dbo.S_OrderMaxID        
        (        
            TableId,        
            DependentId,        
            OrderId,        
            Prefix,        
            type,        
            hsplocationid        
        )        
        VALUES        
        (   2027,        -- TableId - int        
            @LocationId, -- DependentId - int        
            0,           -- OrderId - numeric        
            'TMO',       -- Prefix - varchar(40)        
            0,           -- type - int        
            @LocationId  -- hsplocationid - int        
            );        
        
    END;        
    UPDATE dbo.S_OrderMaxID        
    SET OrderId = OrderId + 1        
    WHERE TableId = 2027        
          AND type = 0        
          AND DependentId = @LocationId        
          AND hsplocationid = @LocationId;        
        
    DECLARE @orderId INT;        
    DECLARE @OrderNo1 VARCHAR(50);        
        
    SELECT @orderId = OrderId,        
           @OrderNo1 = Prefix + CONVERT(VARCHAR(20), OrderId)        
    FROM dbo.S_OrderMaxID        
    WHERE TableId = 2027        
          AND type = 0        
          AND DependentId = @LocationId        
          AND hsplocationid = @LocationId;        
        
        
    DECLARE @RequestRegistrationNo VARCHAR(30)=''      
      
    IF @orderId > 0        
    BEGIN        
        
        INSERT INTO dbo.o_TransfusionOrder        
        (        
            IACode,        
            RegistrationNo,        
            IPID,        
            Age,        
            DoctorId,        
   Specid,        
            StationId,        
            StationSlno,        
            OrderStatus,        
  RequestFromOutside,        
            TransfusionDate,        
            Priority,        
            BloodGroupId,        
            RHFactor,        
            PT,        
            APTT,        
            Hemoglobin,                PlateletCount,        
            ReasonForTransfusion,        
            ClinicalDiagnosisHistory,        
            PreviousTransfusionHistory,        
            PrevBloodGroup,        
            PrevRHFactor,        
            PrevReactionRemark,        
            EverPregnant,        
            PregnancyHistory,        
            Deleted,        
            LocationId,        
            Datetime,        
            OperatorId,        
            groupid,        
            TBillFO,        
   Remarks      
    ,RequestPrivateHealthFacilityId      
    ,RequestRegistrationNo      
    ,RequestPatientName      
    ,RequestIsDobAge      
    ,RequestDateOfBirth      
    ,RequestAge      
    ,RequestAgeTypeId      
    ,RequestGenderId      
            
        )        
        VALUES        
     (   @iacode,               -- IACode - varchar(10)        
            @Regno,                -- RegistrationNo - int        
            @ipid,                 -- IPID - int        
            @age,                  -- Age - int        
            @doctorId,        
   @Specid,             -- DoctorId - int        
            @StationId,            -- StationId - int        
            @OrderNo1,             -- StationSlno - varchar(50)        
            1,                     -- OrderStatus - int        
            @ReqOutSide,           -- RequestFromOutside - bit        
            @TransfusionDate,      -- TransfusionDate - datetime        
            @Priority,             -- Priority - int        
            @BloodGroupId,         -- BloodGroupId - int        
            @RHFactor,             -- RHFactor - int        
            @PT,                   -- PT - int        
            @APTT,                 -- APTT - int        
            @Haemoglobin,          -- Hemoglobin - numeric        
            @PlatletCount,         -- PlateletCount - numeric        
            @ReasonForTransfusion, -- ReasonForTransfusion - varchar(500)        
            @ClinicalDiagnosis,    -- ClinicalDiagnosisHistory - varchar(500)        
            @PreviousTransHistory, -- PreviousTransfusionHistory - bit        
            @PrevBloodGroup,       -- PrevBloodGroup - int        
            @PrevRHFactor,         -- PrevRHFactor - int        
            @PrevReaction,         -- PrevReactionRemark - varchar(500)        
            @EverPregnant,         -- EverPregnant - bit        
            @PregnancyHistory,     -- PregnancyHistory - varchar(500)        
            0,                     -- Deleted - int        
            @LocationId,           -- LocationId - int        
            GETDATE(),             -- Datetime - datetime        
            @operatorId,           -- OperatorId - int        
            @groupid,         
    @TBillFO,        
    @Remarks      
    ,@RequestPrivateHealthFacilityId      
    ,@RequestRegistrationNo      
    ,@RequestPatientName      
    ,@RequestIsDobAge      
    ,@RequestDateOfBirth      
    ,@RequestAge      
    ,@RequestAgeTypeId      
    ,@RequestGenderId      
 );        
        SET @GenOrderId = SCOPE_IDENTITY();        
        
        SET @OrderNo = @OrderNo1 + ',' + CONVERT(VARCHAR(50), @GenOrderId);        
        
        
    END;        
        
END; 