IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].PR_BB_OtpVerify') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE [dbo].PR_BB_OtpVerify
END
GO
CREATE PROCEDURE [dbo].PR_BB_OtpVerify  
(  
 @IsMobileNo BIT=1,  
    @UserId VARCHAR(250),   
 @OTP VARCHAR(6),    
 @GUID VARCHAR(100)  
)   
AS  
BEGIN  
 Set NoCount On;  
 If Not Exists(Select 1 From M_TFM_PrivateHealthFacilityCreation Where  Active=1 And Deleted = 0 And IIF(@IsMobileNo=1,Cast(MobileNO As Varchar(100)),EmailID)=@UserId)  
 Begin  
  Select 0 As Success,'Invalid '+IIF(@IsMobileNo=1,'Mobile No','Email Id')+'.!' As Message  
 End  
 Else  
 Begin  
  IF @IsMobileNo=1 And Exists (Select Id From O_OTP Where OTP=@OTP And TransactionId=@GUID)  
  BEGIN  
   Select 1 AS Success,'OTP verified successfully.!' As Message,*  
   From M_TFM_PrivateHealthFacilityCreation Where  Active=1 And Deleted = 0 And MobileNO=@UserId  
  END   
  Else IF @IsMobileNo=0 And Exists (Select Id From O_Email Where OTP=@OTP And TransactionId=@GUID)  
  BEGIN  
   Select 1 AS Success,'OTP verified successfully.!' As Message,*  
   From M_TFM_PrivateHealthFacilityCreation Where  Active=1 And Deleted = 0 And EmailID=@UserId  
  END  
  ELSE  
  BEGIN  
   Select 0 AS Success,'Failed to verified OTP.!' As Message  
  END  
 End   
END  
  
  
  




