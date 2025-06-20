IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PR_BB_TransfusionOrderReturnDetails]') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE [dbo].[PR_BB_TransfusionOrderReturnDetails]
END
GO
CREATE PROCEDURE [dbo].[PR_BB_TransfusionOrderReturnDetails]    
    @OrdOrderId INT,    
    @OrderId INT,    
    @ComponentId INT,    
    @UnitId varchar(40),    
    @Qty INT,    
    @IsMarkReturn INT,    
    @AccepttestedStock BIT,    
    @RejectReturnStock BIT,    
    @OperatorId INT,    
    @LocationId INT,    
    @remarks VARCHAR(250),    
    @ReturnTATColourChange INT    
AS    
BEGIN    
    
    DECLARE @Orderqty int = 0,    
            @IssuesQty INT = 0,    
            @ReturnQty INT = 0,    
            @TOTALQTY INT = 0    
    
    SELECT @Orderqty = Qty    
    FROM dbo.d_TransfusionOrder    
    WHERE ComponentId = @ComponentId    
          AND OrderId = @OrdOrderId    
          AND Deleted = 0;    
    
    SELECT @IssuesQty = SUM(IssQty)    
    FROM dbo.d_transfustionOrderIssueDetails d    
        INNER JOIN dbo.o_TransfustionOrderIssue o    
            ON o.id = d.orderid    
    WHERE componentId = @ComponentId    
          AND o.OrderId = @OrdOrderId    
          AND o.deleted = 0    
          AND d.deleted = 0    
    
    SELECT @ReturnQty = SUM(Qty)    
    FROM dbo.d_TransfusionOrderReturn d    
        INNER JOIN dbo.O_TransfusionOrderReturn o    
            ON o.id = d.orderid    
    WHERE componentId = @ComponentId    
          AND o.OrderId = @OrdOrderId    
          AND o.deleted = 0    
          AND d.deleted = 0    
    
    SET @TOTALQTY = @Qty + @ReturnQty    
    
    IF @TOTALQTY > @IssuesQty    
    BEGIN    
    
        RETURN    
    END    
    -- Insert data into d_TransfusionOrderReturn table          
    INSERT INTO [dbo].[d_TransfusionOrderReturn]    
    (    
        [OrderId],    
        [ComponentId],    
        [UnitId],    
        [Qty],    
        [IsMarkReturn],    
        [AccepttestedStock],    
        [RejectReturnStock],    
        [Deleted],    
        [OperatorId],    
        [LocationId],    
        [Datetime],    
        [remarks],    
        [ReturnTATColourChange]    
    )    
    VALUES    
    (@OrderId,    
     @ComponentId,    
     @UnitId,    
     @Qty,    
     @IsMarkReturn,    
     @AccepttestedStock,    
     @RejectReturnStock,    
     0  ,    
     @OperatorId,    
     @LocationId,    
     getdate(),    
     @remarks,    
     @ReturnTATColourChange    
    )    
    
    DECLARE @TotalReturnQty INT    
    SELECT @TotalReturnQty = SUM(d.Qty)    
    FROM dbo.d_TransfusionOrderReturn d    
        INNER JOIN dbo.O_TransfusionOrderReturn o    
            ON o.id = d.orderid    
    WHERE componentId = @ComponentId    
          AND o.OrderId = @OrdOrderId    
          AND d.deleted = 0    
          AND o.Deleted = 0    
    
    DECLARE @stansln VARCHAR(50)    
    IF @OrderQty = @TotalReturnQty    
    BEGIN    
        UPDATE dbo.d_TransfusionOrder    
        SET OrderStatus = 5,    
            Datetime = GETDATE(),    
            OperatorId = @operatorId    
        WHERE OrderId = @OrdOrderId    
              AND Deleted = 0    
              AND ComponentId = @ComponentId    
    
        IF @ACCEPTTESTEDSTOCK = 1    
        BEGIN    
            UPDATE DBO.L_TRANSUNITCOMPONENTMAPPING    
            SET STATUS = 1, ---Tested flag        
                ISSUESTATUS = NULL,    
                OTRANSID = NULL,    
                IsReserve = 0,    
                DELETED = 0    
            WHERE UNITID = @UNITID    
                  AND DELETED = 1    
        END    
    
        IF @REJECTRETURNSTOCK = 1    
        BEGIN    
            UPDATE DBO.L_TRANSUNITCOMPONENTMAPPING    
            SET STATUS = 2, ---Rejected flag        
                ISSUESTATUS = 'RejectReturnPatient',    
                RejectedUnitDate = getDate(),    
                DELETED = 1    
            WHERE UNITID = @UNITID    
                  AND DELETED = 1    
        END    
    
    
    
        SELECT @stansln = StationSlno    
        FROM dbo.o_TransfusionOrder    
        WHERE id = @OrdOrderId    
              AND Deleted = 0    
    
    
        INSERT INTO dbo.L_TransAuditStatus    
        (    
            OrderId,    
StationSlno,    
            Status,    
            Operator,    
            DateTime,    
            Deleted,    
            HspLocationId,    
            ComponentId    
        )    
        VALUES    
        (   @OrdOrderId, -- OrderId - int        
            @stansln,    -- StationSlno - varchar(50)        
            5,           -- Status - int        
            @operatorId, -- Operator - int        
            GETDATE(),   -- DateTime - datetime        
            0,           -- Deleted - int        
            @locationId, -- HspLocationId - int        
            @ComponentId -- ComponentId - int        
        )    
    
    
    END    
    ELSE    
    BEGIN    
        UPDATE dbo.d_TransfusionOrder    
        SET OrderStatus = 6,    
            Datetime = GETDATE(),    
            OperatorId = @operatorId    
        WHERE OrderId = @OrdOrderId    
              AND Deleted = 0    
              AND ComponentId = @ComponentId    
    
    
        IF @ACCEPTTESTEDSTOCK = 1    
        BEGIN    
            UPDATE DBO.L_TRANSUNITCOMPONENTMAPPING    
            SET STATUS = 1, ---Tested flag        
                ISSUESTATUS = NULL,    
                OTRANSID = NULL,    
                IsReserve = 0,    
                DELETED = 0    
            WHERE UNITID = @UNITID    
                  AND DELETED = 1    
        END    
    
        IF @REJECTRETURNSTOCK = 1    
        BEGIN    
            UPDATE DBO.L_TRANSUNITCOMPONENTMAPPING    
            SET STATUS = 2, ---Rejected flag        
                ISSUESTATUS = 'RejectReturnPatient',    
                RejectedUnitDate = getDate(),    
                DELETED = 1    
            WHERE UNITID = @UNITID    
                  AND DELETED = 1    
        END    
    
        SELECT @stansln = StationSlno    
        FROM dbo.o_TransfusionOrder    
        WHERE id = @OrdOrderId    
              AND Deleted = 0    
    
    
        INSERT INTO dbo.L_TransAuditStatus    
        (    
            OrderId,    
            StationSlno,    
            Status,    
            Operator,    
            DateTime,    
            Deleted,    
            HspLocationId,    
            ComponentId    
        )    
        VALUES    
        (   @OrdOrderId, -- OrderId - int        
            @stansln,    -- StationSlno - varchar(50)        
            6,           -- Status - int        
            @operatorId, -- Operator - int        
            GETDATE(),   -- DateTime - datetime        
            0,           -- Deleted - int        
            @locationId, -- HspLocationId - int        
            @ComponentId -- ComponentId - int        
        )    
    -------Parital Issued        
    
    END    
    
    
    DECLARE @component VARCHAR(50)    
    
    SELECT @component = ComponentId    
    FROM dbo.m_TransComponentMaster    
    WHERE id = @ComponentId    
          AND Deleted = 0    
          AND HspLocationId = @locationId    
    
    IF @ACCEPTTESTEDSTOCK = 1    
    BEGIN    
        UPDATE dbo.l_BloodComponentStock    
        SET Deleted = 0,    
            OStatus = 'PatientAgainstReturn'    
        WHERE unitid = @UnitId    
              AND componentid = @component    
              AND Deleted = 1    
              AND quantity > 0    
    end    
    
    IF @REJECTRETURNSTOCK = 1    
    BEGIN    
        UPDATE dbo.l_BloodComponentStock    
        SET Deleted = 1,    
            OStatus = 'PatientAgainstRejectReturn'    
        WHERE unitid = @UnitId    
              AND componentid = @component    
              AND Deleted = 1    
              AND quantity > 0    
    END    
    
  IF @REJECTRETURNSTOCK = 1    
    BEGIN    
        UPDATE dbo.d_transfustionOrderIssueDetails    
        SET Status = 2    
        WHERE Unit = @UnitId    
    END    
    
 IF @ACCEPTTESTEDSTOCK = 1    
    BEGIN    
        UPDATE dbo.d_transfustionOrderIssueDetails    
        SET Status = 3    
        WHERE Unit = @UnitId                 
    END    
    
    RETURN    
    
END