IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PR_BB_SentOTP]') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE [dbo].[PR_BB_SentOTP]
END
GO
CREATE PROCEDURE [dbo].[PR_BB_SentOTP]  
(  
    @IsMobileNo BIT=1,  
    @UserId VARCHAR(250),  -- Either Email or Mobile No based on @IsMobileNo  
    @GUID VARCHAR(50)  
)  
AS  
-- 
BEGIN  
 Set NoCount On;  
 If Not Exists(Select 1 From M_TFM_PrivateHealthFacilityCreation Where Active=1 And Deleted = 0 And IIF(@IsMobileNo=1,Cast(MobileNO As Varchar(100)),EmailID)=@UserId)  
 Begin  
  Select 0 As Success,'Invalid '+IIF(@IsMobileNo=1,'Mobile No','Email Id')+'.!' As Message  
 End  
 Else  
 Begin  
  DECLARE @OTP VARCHAR(6),  
            @hsplocid INT,  
            @EventId INT,  
            @MailFrom VARCHAR(MAX),  
            @Subject VARCHAR(MAX),  
            @CCmailID VARCHAR(MAX),  
            @EmailTemplate VARCHAR(MAX),  
            @SMSFlag SMALLINT,  
            @RefFlag INT,  
            @RefSMSTemplate VARCHAR(500),  
            @RefToPatient SMALLINT  
  
  SET @OTP = (SELECT RIGHT('111111' + CAST(CAST((RAND() * 1000000) AS INT) AS VARCHAR), 6))  
  SET @hsplocid = (SELECT TOP 1 id FROM dbo.M_Organization WHERE Deleted = 0)  
  
  IF @IsMobileNo = 1  
  BEGIN  
   SELECT @RefFlag = Active,  
       @RefSMSTemplate = Template,  
       @RefToPatient = ToPatient,  
       @EventId = Id  
   FROM dbo.M_SMSConfig WITH (NOLOCK)  
   WHERE EventName = 'Mobile Verification'  
  
   SELECT @SMSFlag = ActiveSMS FROM dbo.M_Organization WITH (NOLOCK) WHERE Id = @hsplocid  
  
   IF @SMSFlag = 1 AND @RefFlag = 1 AND ISNULL(@UserId, '') <> '' AND @GUID <> ''  
   BEGIN  
    SET @RefSMSTemplate = REPLACE(@RefSMSTemplate, '<OTP>', CAST(@OTP AS VARCHAR(10)))  
  
    INSERT INTO dbo.D_SMS (MobileNo, MessageText, EventId, StartDateTime, IsSent, LocationId)  
    VALUES (@UserId, @RefSMSTemplate, @EventId, GETDATE(), 0, @hsplocid)  
  
    INSERT INTO dbo.O_OTP VALUES (@GUID, @OTP)  
  
    SELECT 1 AS Success, 'OTP sent to your Mobile No.!' AS Message  
   END  
   ELSE  
   BEGIN  
    SELECT 0 AS Success, 'Something went wrong.!' AS Message  
   END  
  END  
  ELSE  
  BEGIN  
   SELECT @EventId = Id,  
       @MailFrom = MailFrom,  
       @CCmailID = MailCC,  
       @Subject = [Subject],  
       @EmailTemplate = EmailBody  
   FROM M_EmailConfig WITH (NOLOCK)  
   WHERE HspLocationId = @hsplocid AND IsEmailActive = 1 AND Deleted = 0 AND EventName = 'Email Verification'  
  
   IF ISNULL(@MailFrom, '') <> '' AND @UserId <> ''  
   BEGIN  
    SET @EmailTemplate = REPLACE(@EmailTemplate, '<OTP>', CAST(@OTP AS VARCHAR(10)))  
  
    INSERT INTO dbo.D_EMAIL (EventName, EventId, [Subject], BodyOfEmail, ToEmailID, FromEmailID, CCEmailID, StartDate, IsSent)  
    VALUES ('Email Verification', @EventId, @Subject, @EmailTemplate, @UserId, @MailFrom, @CCmailID, GETDATE(), 0)  
  
    INSERT INTO dbo.O_Email VALUES (@GUID, @OTP)  
  
    SELECT 1 AS Success, 'OTP sent to your Email ID.!' AS Message  
   END  
   ELSE  
   BEGIN  
    SELECT 0 AS Success, 'Something went wrong.!' AS Message  
   END  
  END  
 End  
END  


