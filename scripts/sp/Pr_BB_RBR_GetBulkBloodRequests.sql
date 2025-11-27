CREATE PROCEDURE Pr_BB_RBR_GetBulkBloodRequests    
@PvtFacilityId INT
AS    
BEGIN    
    SELECT     
        h.RequestId,    
        h.PrivateFacilityid,    
  d.FacilityName,    
  h.RequestDateTime,    
        h.RequestDateFrom,    
        h.RequestDateTo,    
        h.IsVarify,    
           
              
  IIF(IsNull(h.Isvarify,0)=1 ,'Verified','Pending') As Status    
    FROM o_Trans_BloodRequestForAgainstBulkIssue h    
	                  
    left JOIN D_Trans_BloodRequestForAgainstBulkIssue d ON h.RequestId = d.OrderId    
    WHERE     
        IsNull(h.Deleted,0) = 0 AND    
        IsNull(d.Deleted,0) = 0 AND
		d.CreatedBy = @PvtFacilityId
    ORDER BY h.RequestId DESC;    
END; 