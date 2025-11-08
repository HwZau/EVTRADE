using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EVTrade.API.Migrations
{
    /// <inheritdoc />
    public partial class AddProductBatteryId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Only add the column/index/foreign key if it does not already exist in the database.
            migrationBuilder.Sql(@"
IF COL_LENGTH('ProductGiaunhSE150014', 'battery_id') IS NULL
BEGIN
    ALTER TABLE [ProductGiaunhSE150014] ADD [battery_id] int NULL;
    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_ProductGiaunhSE150014_battery_id' AND object_id = OBJECT_ID('ProductGiaunhSE150014'))
    BEGIN
        CREATE INDEX [IX_ProductGiaunhSE150014_battery_id] ON [ProductGiaunhSE150014]([battery_id]);
    END
    IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK__ProductGi__Battery__00000000' AND parent_object_id = OBJECT_ID('ProductGiaunhSE150014'))
    BEGIN
        ALTER TABLE [ProductGiaunhSE150014]
        ADD CONSTRAINT [FK__ProductGi__Battery__00000000]
        FOREIGN KEY ([battery_id]) REFERENCES [BatteryGiaunhSE150014]([Battery_id]) ON DELETE SET NULL;
    END
END
");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK__ProductGi__Battery__00000000",
                table: "ProductGiaunhSE150014");

            migrationBuilder.DropIndex(
                name: "IX_ProductGiaunhSE150014_battery_id",
                table: "ProductGiaunhSE150014");

            migrationBuilder.DropColumn(
                name: "battery_id",
                table: "ProductGiaunhSE150014");
        }
    }
}
