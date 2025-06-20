IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PR_Trans_SaveOrderDetails]') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE [dbo].[PR_Trans_SaveOrderDetails]
END
GO    
/*-----------------------------------------------------------------------------          
'(C) 2010 TrioTree Technologies Pvt Ltd.       
'Procedure Name   :   PR_Trans_SaveOrderDetails        
'Description   : For getting Master Data.        
'Transaction   :   Yes      
'Created By    :   Abhishek Upadhyaya          
'Created on    :   09-05-2017        
'ModIFied By   :            
'ModIFied on   :       
'Revision History  :     
'----------------------------------------------------------------------------*/        
          
CREATE  PROCEDURE [dbo].[PR_Trans_SaveOrderDetails]    
    @OrderId INT ,    
    @ComponentId INT ,    
    @Qty INT ,    
    @OperatorId INT ,    
    @locationId INT,    
 @OPBillid INT=0    
AS    
    BEGIN    
    
        DECLARE @stationsln VARCHAR(30)    
        SELECT  @stationsln=StationSlno    
        FROM    dbo.o_TransfusionOrder    
        WHERE   id = @OrderId    
                AND LocationId = @locationId    
                AND Deleted = 0    
    
    
        INSERT  INTO dbo.d_TransfusionOrder    
                ( OrderId ,    
                  ComponentId ,    
                  Qty ,    
                  Issued ,    
                  Deleted ,    
                  OperatorId ,    
                  LocationId ,    
                  Datetime ,    
                  OrderStatus,    
      OPBillId    
                )    
        VALUES  ( @OrderId , -- OrderId - int    
                  @ComponentId , -- ComponentId - int    
                  @Qty , -- Qty - int    
                  0 , -- Issued - int    
                  0 , -- Deleted - int    
                  @OperatorId , -- OperatorId - int    
                  @locationId , -- LocationId - int    
                  GETDATE() ,  -- Datetime - datetime    
                  1,    
      @OPBillid    
                )    
    
    
           
        INSERT  INTO dbo.L_TransAuditStatus    
                ( OrderId ,    
                  StationSlno ,    
                  Status ,    
                  Operator ,    
                  DateTime ,    
                  Deleted ,    
                  HspLocationId,    
      ComponentId    
         
                )    
        VALUES  ( @OrderId , -- OrderId - int    
                  @stationsln , -- StationSlno - varchar(50)    
                  1 , -- Status - int    
                  @OperatorId , -- Operator - int    
                  GETDATE() , -- DateTime - datetime    
                  0 , -- Deleted - int    
                  @locationId,  -- HspLocationId - int    
      @ComponentId    
                )    
    END    
    