USE university_event_management;
GO

IF COL_LENGTH('bookings', 'booking_code') IS NULL
BEGIN
    ALTER TABLE bookings ADD booking_code NVARCHAR(20) NULL;
END
GO

IF COL_LENGTH('bookings', 'quantity') IS NULL
BEGIN
    ALTER TABLE bookings ADD quantity INT NOT NULL CONSTRAINT DF_bookings_quantity DEFAULT 1;
END
GO

UPDATE bookings
SET booking_code = CONCAT('BK-', RIGHT('000000' + CAST(ABS(CHECKSUM(booking_id)) % 1000000 AS VARCHAR(6)), 6))
WHERE booking_code IS NULL OR LTRIM(RTRIM(booking_code)) = '';
GO

UPDATE bookings
SET quantity = 1
WHERE quantity IS NULL OR quantity < 1;
GO

ALTER TABLE bookings ALTER COLUMN booking_code NVARCHAR(20) NOT NULL;
GO
