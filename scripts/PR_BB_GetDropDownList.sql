IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'PR_BB_GetDropDownList') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE PR_BB_GetDropDownList
END
GO

  
CREATE Proc PR_BB_GetDropDownList    
@Type Varchar(100)=Null,
@HspLocationId Int=0 
As    
-- PR_BB_GetDropDownList 'GetTFMOrganizerList',7  
Begin    
 Set NoCount On;    
 If(IsNull(@Type,'')<>'' And @Type='GetDoctor')    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message    
  ,ME.Id,ME.FirstName+IIF(IsNull(ME.MiddleName,'')='','',+' '+ME.MiddleName)    
  +IIF(IsNull(ME.LastName,'')='','',+' '+ME.LastName)  As Name,LD.SpecialisationId    
  From M_Employee ME With(NoLock)     
  Left join L_Doctorspecialisation LD With(NoLock) On ME.Id=LD.EmpId    
  Where ME.Deleted=0    
 End    
 Else If(IsNull(@Type,'')<>'' And @Type='GetSpecialty')    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message,MS.Id,MS.Name    
  From m_specialisation MS With(NoLock)     
  Where MS.Deleted=0    
 End    
 Else If(IsNull(@Type,'')<>'' And @Type='GetBloodGroup')    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message,MA.Id,MA.Name    
  From m_ABO MA With(NoLock)     
  Where MA.Deleted=0    
 End    
 Else If(IsNull(@Type,'')<>'' And @Type='GetRhFactor')    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message,MH.Id,MH.Name    
  From m_RH MH With(NoLock)     
  Where MH.Deleted=0    
 End    
 Else If(IsNull(@Type,'')<>'' And @Type='GetComponent')    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message,MT.Id,MT.ComponentName    
  From m_TransComponentMaster MT With(NoLock)     
  Where MT.Deleted=0    
 End    
 Else If(IsNull(@Type,'')<>'' And @Type='GetGender')    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message,MSE.Id,MSE.Name    
  From M_Sex MSE With(NoLock)     
  Where MSE.Deleted=0    
 End    
 Else If(IsNull(@Type,'')<>'' And @Type='GetFacility')    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message,MO.Id,MO.Name    
  From M_Organization MO With(NoLock)     
  Where MO.Deleted=0    
 End  
 Else If(IsNull(@Type,'')<>'' And @Type='GetTFMOrganizerList' And @HspLocationId>0)    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message
  exec PR_TFM_GetOrganizerList @HspLocationId
 End   
 Else If(IsNull(@Type,'')<>'' And @Type='GetTFMVenueList' And @HspLocationId>0)    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message
  exec PR_TFM_GetVenueList @HspLocationId
 End 
  Else If(IsNull(@Type,'')<>'' And @Type='GetTFMMobileSiteList' And @HspLocationId>0)    
 Begin    
  Select 1 As Success,'Record fetched successfully.!' As Message
  exec PR_TFM_GetMobileList @HspLocationId
 End 
 Else    
 Begin    
  Select 0 As Success,'Something went wrong.!' As Message    
 End    
End    
    