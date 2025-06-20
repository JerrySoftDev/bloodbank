IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PR_BB_TransfusionOrderReturnDetails]') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE [dbo].[PR_BB_TransfusionOrderReturnDetails]
END
GO
CREATE procedure PR_Trans_FetchIssueForReturnDetailsById          
(          
    @OrderId INT,          
    @LocId INT          
)          
AS          
SET NOCOUNT ON;          
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;          
BEGIN          
          
    SELECT DISTINCT db.Unit,          
           db.IssQty,          
           db.deleted,          
           db.datetime,          
           db.componentid,          
           db.Remarks,          
           CASE          
               WHEN ISNULL(mtcm.Canbereturned, 0) = 0 THEN          
                   3 -- Yellow                       
               WHEN ISNULL(mtcm.Canbereturned, 0) = 1          
                    AND (GETDATE() <= DATEADD(DAY, mtcm.ReturnTAT, db.datetime)) THEN          
                   1 -- White                       
               WHEN ISNULL(mtcm.Canbereturned, 0) = 1          
                    AND (GETDATE() > DATEADD(DAY, mtcm.ReturnTAT, db.datetime)) THEN          
                   2 -- Pink                       
               ELSE          
                   4          
           END AS ReturnTATColourChange          
    FROM d_transfustionOrderIssueDetails db with (nolock)          
        INNER JOIN L_TransUnitComponentMapping lt WITH (NOLOCK)          
            ON lt.id = db.componentId          
        INNER JOIN m_TransComponentMaster mtcm WITH (NOLOCK)          
            ON mtcm.ComponentId = lt.ComponentID          
    WHERE db.Deleted = 0          
          AND orderid = @OrderId     
    AND db.status = 1         
END 