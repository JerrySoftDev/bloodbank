IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'Pr_BB_RBR_GetBulkBloodRequests') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE Pr_BB_RBR_GetBulkBloodRequests
END
GO
CREATE PROCEDURE Pr_BB_RBR_GetBulkBloodRequests    
AS    
BEGIN    
    SELECT     
        h.RequestId,    
        h.FacilityId,    
  d.FacilityName,    
  h.CreatedDate,    
        h.RequestDateFrom,    
        h.RequestDateTo,    
        h.IsVarify,    
           
              
  IIF(IsNull(h.Isvarify,0)=1 ,'Verified','Pending') As Status    
    FROM BBN_h_BloodRequestHeaders h    
    left JOIN BBN_d_PublicBulkBloodRequests d ON h.RequestId = d.OrderId    
    WHERE     
        IsNull(h.Deleted,0) = 0 AND    
        IsNull(d.Deleted,0) = 0    
    ORDER BY h.RequestId DESC;    
END; 