IF NOT EXISTS
(
    SELECT *
    FROM syscolumns
    WHERE id = OBJECT_ID('BBN_h_BloodRequestHeaders')
          AND name = 'RequestDateTo'
)
BEGIN
	ALTER TABLE BBN_h_BloodRequestHeaders ADD RequestDateTo DATETIME NULL;
END
GO

IF NOT EXISTS
(
    SELECT *
    FROM syscolumns
    WHERE id = OBJECT_ID('BBN_h_BloodRequestHeaders')
          AND name = 'RequestDateFrom'
)
BEGIN
	ALTER TABLE BBN_h_BloodRequestHeaders ADD RequestDateFrom DATETIME NULL;
END
GO

IF NOT EXISTS
(
    SELECT *
    FROM syscolumns
    WHERE id = OBJECT_ID('BBN_d_PublicBulkBloodRequests')
          AND name = 'FacilityName'
)
BEGIN
	ALTER TABLE BBN_d_PublicBulkBloodRequests ADD FacilityName VARCHAR(200) NULL;
END
GO
