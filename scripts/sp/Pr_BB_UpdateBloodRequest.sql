IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'Pr_BB_UpdateBloodRequest') AND type in (N'P', N'PC'))
BEGIN
    DROP PROCEDURE Pr_BB_UpdateBloodRequest
END
GO
CREATE PROCEDURE Pr_BB_UpdateBloodRequest    
    @IsVerify BIT,    
    @Deleted BIT,    
    @CreatedBy INT,    
    @RequestIds Varchar(Max)    
AS    
BEGIN    
 DECLARE @Status Bit=0,@Message Varchar(Max)=''    
    
    BEGIN TRY    
  DECLARE @RequestList TABLE (RequestId INT);    
        INSERT INTO @RequestList (RequestId)    
        SELECT TRY_CAST(Item AS INT)    
        FROM SplitString(@RequestIds, ',')    
        WHERE ISNULL(Item, '') <> '' AND ISNUMERIC(Item) = 1;    
    
        IF NOT EXISTS (    
            SELECT 1    
            FROM @RequestList rl    
            JOIN BBN_h_BloodRequestHeaders h ON h.RequestId = rl.RequestId    
        )    
        BEGIN    
            SET @Status = 0;    
            SET @Message = 'Invalid RequestId(s). No matching records found.';    
            SELECT @Status AS Status, @Message AS Message;    
            RETURN;    
        END    
        Else IF @IsVerify = 1    
        BEGIN    
            UPDATE BBN_h_BloodRequestHeaders    
            SET IsVarify = @IsVerify,    
                VerifiedBy = @CreatedBy,    
                VerifiedDatetIme = GETDATE()    
            WHERE RequestId In (Select Item From SplitString(@RequestIds,',') Where IsNull(Item,'')<>'' And IsNull(Item,'')<>'0');    
   Set @Status=1    
   Set @Message='Verified Successfully.'    
        END    
        Else IF @Deleted = 1    
        BEGIN    
            UPDATE BBN_h_BloodRequestHeaders    
            SET Deleted = @Deleted    
            WHERE RequestId In (Select Item From SplitString(@RequestIds,',') Where IsNull(Item,'')<>'' And IsNull(Item,'')<>'0');    
   Set @Status=1    
   Set @Message='Deleted successfully.'    
        END    
  Else    
  Begin    
   Set @Status=0    
   Set @Message='Something went wrong.'    
  End    
    END TRY    
    BEGIN CATCH    
        Set @Status=0    
  Set @Message='Error Line No:- '+Cast(ERROR_LINE() As Varchar)+', Error Message :-'+ERROR_MESSAGE()+'.'    
    END CATCH    
Select @Status As Status,@Message As Message    
END 