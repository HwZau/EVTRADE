using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EVTrade.API.Migrations
{
    /// <inheritdoc />
    public partial class AddModelColumn : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Model",
                table: "ProductGiaunhSE150014",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Model",
                table: "ProductGiaunhSE150014");
        }
    }
}
