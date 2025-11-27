IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PR_BB_SaveReturnIssueListHeader_WithHandOverName]') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE [dbo].[PR_BB_SaveReturnIssueListHeader_WithHandOverName]
END
GO

CREATE PROCEDURE [dbo].[PR_BB_SaveReturnIssueListHeader_WithHandOverName]      
    @Ipid INT,      
    @OperatorId INT,      
    @HSPLocationId INT,      
    @IssueId INT,     
    @OrderId INT,    
    @IAcode VARCHAR(10) = NULL,   -- Optional      
    @RegNO INT = NULL,            -- Optional      
    @Pvtfacility INT = NULL,      -- Optional      
    @HandOverToName VARCHAR(100) = NULL,  -- New parameter for handover name
    @OrderNo INT OUTPUT           -- OUTPUT parameter to return OrderId      
AS      
BEGIN      
    -- Insert data into O_TransfusionOrderReturn table      
    INSERT INTO [dbo].[O_TransfusionOrderReturn]      
    (      
        [Ipid],      
        [OrderStatus],      
        [OperatorId],      
        [HSPLocationId],      
        [Deleted],      
        [CurrentDateTime],      
        [OrderId],      
        [IssueId],      
        [IAcode],      
        [RegNO],      
        [Pvtfacility],
        [HandOverToName]  -- Add HandOverToName field
    )      
    VALUES      
    (      
        @Ipid,      
        5,                              
        @OperatorId,      
        @HSPLocationId,      
        0,                           -- Assuming this is a fixed value (Deleted)      
        GETDATE(),                   -- Current DateTime      
        @OrderId,                         -- OrderId will be generated automatically as IDENTITY      
        @IssueId,      
        @IAcode,      
        @RegNO,      
        @Pvtfacility,
        @HandOverToName  -- Insert the handover name
    )      
      
    -- Retrieve the generated OrderId and set it to the output parameter @OrderNo      
    SET @OrderNo = SCOPE_IDENTITY()      
    
END
