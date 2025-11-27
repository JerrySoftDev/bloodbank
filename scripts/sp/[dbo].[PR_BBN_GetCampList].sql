IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PR_BBN_GetCampList]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[PR_BBN_GetCampList]
GO
CREATE PROCEDURE [dbo].[PR_BBN_GetCampList]
(
    @Hsplocation INT = 0, -- This parameter is now UNUSED for filtering
    @ActualDate DATETIME = NULL
)
AS
SET NOCOUNT ON;
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
BEGIN

  
    DECLARE @FDate DATETIME
    DECLARE @TDate DATETIME
    DECLARE @CurrentDateTime DATETIME
    SET @CurrentDateTime = GETDATE()
    
    IF @ActualDate IS NULL
    BEGIN
        SET @FDate = '1900-01-01 00:00:00'; 
        SET @TDate = '1900-01-01 23:59:59'; 
    END
    ELSE
    BEGIN
        SET @FDate = CONVERT(VARCHAR, CONVERT(DATE, @ActualDate)) + ' 00:00:00';
        SET @TDate = CONVERT(VARCHAR, CONVERT(DATE, @ActualDate)) + ' 23:59:59';
    END
    
    
    SELECT DISTINCT
        em.ID AS Id, 
        em.OrganizerId AS orgaId,
        em.MobileSiteId AS mobilesitId,
        em.VenueId AS VenueId,
        em.PreferredFromDate AS FromDate,
        em.PreferredToDate AS ToDate,
        em.FromTime,
        em.ToTime,
        em.RequestStatus, 
        
        CASE
            WHEN em.MobileSiteId = 0 THEN em.OtherMobileSiteName
            ELSE ms.MobileSiteName
        END AS MobileSiteName,
        
        CASE
            WHEN em.VenueId = 0 THEN em.OtherVenueName
            ELSE v.Venue_Name
        END AS Venue_Name,
        
        o.OrganizerName,
        
        CONCAT(
            o.OrganizerName, 
            ' - ', 
            CASE WHEN em.MobileSiteId = 0 THEN em.OtherMobileSiteName ELSE ms.MobileSiteName END,
            ' - ', 
            CASE WHEN em.VenueId = 0 THEN em.OtherVenueName ELSE v.Venue_Name END
        ) AS CampName,
        
        NULL AS ExpectedDonors, 
        CONVERT(BIT, 0) AS Conducted, 
        
        (CASE 
            WHEN ISNULL(DATEDIFF(mi, 
                CONVERT(DATETIME, CONVERT(DATE, em.PreferredToDate)) + CONVERT(DATETIME, em.ToTime), 
                @CurrentDateTime
            ), 0) > 0 
            THEN 1
            ELSE 0 
        END) AS IsTimeExtended,
        
        CONVERT(BIT, 0) AS CampInUse 

    INTO #M_Tem_EventMapping 
    FROM dbo.OrganizerRequests em
        LEFT JOIN dbo.M_TEM_BloodDonationOrganizer o
            ON o.id = em.OrganizerId
        LEFT JOIN dbo.M_TEM_MobileSite ms
            ON ms.id = em.MobileSiteId AND em.MobileSiteId <> 0
        LEFT JOIN dbo.M_TEM_venue v
            ON v.Id = em.VenueId AND em.VenueId <> 0
    
    WHERE 
        em.IsDeleted = 0 
        
        AND (
            @ActualDate IS NULL 
            OR CONVERT(DATE, @ActualDate) BETWEEN CONVERT(DATE, em.PreferredFromDate) AND CONVERT(DATE, em.PreferredToDate)
        )
    
    ------------------------------------------------Check based on Episode (CampInUse)
    
    UPDATE em_temp
    SET CampInUse =
        (
            SELECT TOP 1
                (CASE
                    WHEN ISNULL(ed.CampId, 0) > 0 THEN 1
                    ELSE 0
                END)
            FROM dbo.D_EpisodeDetails ed WITH (NOLOCK)
            WHERE ed.CampId = em_temp.ID
                AND ed.Deleted = 0
                AND ISNULL(ed.CampId, 0) > 0
        )
    FROM #M_Tem_EventMapping em_temp
    WHERE ISNULL(CampInUse, 0) = 0
    
    
    ------------------------------------------------Final Result Sets
    
    
    SELECT 
        em.Id,
        em.CampName,
        em.OrganizerName,
        em.MobileSiteName,
        em.Venue_Name,
        em.ExpectedDonors, 
        em.FromDate,
        em.ToDate,
        em.orgaId,
        em.mobilesitId,
        em.VenueId,
       
        (CASE
            WHEN CONVERT(DATE, em.FromDate) = CONVERT(DATE, em.ToDate) THEN
                FORMAT(em.FromDate, 'dd/MMM/yyyy')
            ELSE
                CONCAT(FORMAT(em.FromDate, 'dd/MMM/yyyy'), ' to ', FORMAT(em.ToDate, 'dd/MMM/yyyy'))
        END) AS DT,
        
        CONCAT(FORMAT(em.FromTime, 'HH:mm'), ' to ', FORMAT(em.ToTime, 'HH:mm')) AS TM,
        IsTimeExtended,
        ISNULL(CampInUse, 0) AS CampInUse,
        em.Conducted, 
        em.RequestStatus 
    FROM #M_Tem_EventMapping em
    
    
    
    SELECT DISTINCT
        mobilesitId,
        MobileSiteName
    FROM #M_Tem_EventMapping
    
    
   
    DROP TABLE #M_Tem_EventMapping
END