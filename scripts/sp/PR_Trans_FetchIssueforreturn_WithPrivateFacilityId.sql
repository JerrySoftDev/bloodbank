IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PR_Trans_FetchIssueforreturn_WithPrivateFacilityId]') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE [dbo].[PR_Trans_FetchIssueforreturn_WithPrivateFacilityId]
END
GO

CREATE PROCEDURE [dbo].[PR_Trans_FetchIssueforreturn_WithPrivateFacilityId]            
(            
    @fromdate AS DATETIME,            
    @Todate AS DATETIME,            
    @UHID AS INTEGER = 0,            
    @Iacode as Varchar(50) = '',            
    @locid AS INTEGER = 0,
    @PrivateHealthFacilityId AS INTEGER = 0            
)            
AS        
SET NOCOUNT ON;            
            
SET @fromdate = CONVERT(VARCHAR, @fromdate, 23) + ' 00:00:00';            
SET @Todate = CONVERT(VARCHAR, @Todate, 23) + ' 23:59:59';            
BEGIN            
            
         
SELECT DISTINCT           
        ti.IssDateTime AS IssueDateTime,            
        t.id AS orderid,            
        ti.stationsln as Issueorderno,            
        ti.id as IssueNo,            
        count(tfoid.orderid) as IssueQty,            
        CASE            
            WHEN t.Priority = 1 THEN            
                'Desperate'            
            WHEN t.Priority = 2 THEN            
                'Urgent'            
            WHEN t.Priority = 3 THEN            
                'Non-Urgent'            
            WHEN t.Priority = 4 THEN            
                'Type and Screen'            
            ELSE            
                ' '            
        END AS Priority,            
        (CASE            
             WHEN ISNULL(t.RegistrationNo, 0) > 0 THEN            
        (LTRIM(RTRIM(t.IACode)) + '.' + CONVERT(VARCHAR(10), LTRIM(RTRIM(t.RegistrationNo))))            
             ELSE            
                 ''            
         END            
        ) AS UHID,            
        (CASE            
             WHEN ISNULL(t.IPID, 0) > 0 THEN            
                 CONVERT(VARCHAR(10), t.IPID)            
             ELSE            
                 CONVERT(VARCHAR(10), '')            
         END            
        ) AS IPNo,           
            
   (CASE            
             WHEN ISNULL(t.RegistrationNo, 0) > 0 THEN            
        (CAST((mp.Title) AS VARCHAR(200)) + ' ' + CAST((mp.Firstname) AS VARCHAR(200)) + ' '            
         + CAST((mp.MiddleName) AS VARCHAR(200)) + ' ' + CAST((mp.LastName) AS VARCHAR(200))            
        )          
             ELSE            
                 t.RequestPatientName            
         END            
        ) AS PatientName,           
            
             
        --(CAST((mp.Title) AS VARCHAR(200)) + ' ' + CAST((mp.Firstname) AS VARCHAR(200)) + ' '            
        -- + CAST((mp.MiddleName) AS VARCHAR(200)) + ' ' + CAST((mp.LastName) AS VARCHAR(200))            
        --) AS PatientName,           
             
        ISNULL(mb.Name, '') AS BloodGroup,            
        CASE            
            WHEN t.RequestFromOutside = 1 THEN            
                'Yes'            
            ELSE            
                'NO'            
        END AS Outsideagency,            
        ISNULL(me.Name, '') AS Doctorname,            
        mu.Name AS Username,            
        ISNULL(mt.Name, '') AS Status,            
        mtm.ComponentName AS ComponentName,            
        ISNULL(t.OrderStatus, 0) as OrderStatus,            
        ti.HandOverTo,            
        isnull(ti.Remarks, '') as IssueRemarks,            
        otr.HandOverToName as ReturnHandOverToName,            
        otr.Remarks as ReturnRemarks,            
        '' as hFacility,
        @PrivateHealthFacilityId AS PrivateFacilityId  -- Add PrivateFacilityId to the response
    FROM dbo.o_TransfusionOrder t WITH (NOLOCK)            
        INNER JOIN dbo.d_TransfusionOrder dt WITH (NOLOCK)            
            ON t.id = dt.OrderId        
    INNER JOIN dbo.o_TransfustionOrderIssue ti            
            ON ti.OrderId = t.id          
   INNER JOIN dbo.d_transfustionOrderIssueDetails tfoid            
            ON tfoid.OrderId = ti.id         
        
        LEFT OUTER JOIN dbo.m_TransOrderStatus mt WITH (NOLOCK)            
            ON mt.id = t.OrderStatus            
        INNER JOIN dbo.m_users mu WITH (NOLOCK)            
            ON mu.Id = t.OperatorId            
        LEFT OUTER JOIN dbo.M_Patient mp WITH (NOLOCK)            
            ON mp.Registrationno = t.RegistrationNo            
               AND mp.IACode = t.IACode            
        LEFT OUTER JOIN dbo.m_bloodgroup mb WITH (NOLOCK)            
            ON mb.ABOid = t.BloodGroupId            
               AND t.RHFactor = mb.RHFactorId            
        INNER JOIN dbo.m_TransComponentMaster mtm WITH (NOLOCK)            
            ON mtm.id = dt.ComponentId            
        LEFT OUTER JOIN dbo.M_Employee me WITH (NOLOCK)            
            ON me.ID = t.DoctorId            
        LEFT OUTER JOIN dbo.M_Inpatient mip WITH (NOLOCK)            
            ON mip.REGISTRATIONNO = mp.Registrationno            
               AND mip.IACODE = mp.IACode            
               AND mip.IPID = t.IPID               
            
        LEFT JOIN dbo.O_TransfusionOrderReturn otr WITH (NOLOCK)            
            ON otr.OrderId = t.id            
   where          
          
     ti.IssDateTime >= @fromdate            
         AND ti.IssDateTime <= @Todate            
          --AND dt.OrderStatus IN ( 3, 6 )            
          AND mtm.Deleted = 0            
          AND (            
                  @UHID = 0            
                  OR (t.RegistrationNo = @UHID)            
              )            
          AND (            
                  @Iacode = ''            
                  OR t.IACode = @Iacode            
              )            
          AND t.LocationId = @locid          
    AND ti.ConsolidatedBillInvoiceId IS NULL         
      AND tfoid.Status=1      
 group by         
 ti.IssDateTime,            
        t.id,            
        ti.stationsln,            
        ti.id ,            
       t.RegistrationNo,           
       t.IACode, t.IPID,        
    mp.Title,mp.Firstname, mp.LastName            
             
      ,mb.Name,t.RequestFromOutside,        
                
        mu.Name ,        
        mt.Name,            
        mtm.ComponentName,            
        t.OrderStatus,            
        ti.HandOverTo,            
        ti.Remarks,            
        otr.HandOverToName,            
        otr.Remarks ,        
  t.Priority,        
  mp.MiddleName        
  ,me.Name        
  ,t.RequestPatientName      
              
            
END;
