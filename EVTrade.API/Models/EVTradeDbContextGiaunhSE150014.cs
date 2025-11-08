using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace EVTrade.API.Models;

public partial class EVTradeDbContextGiaunhSE150014 : DbContext
{
    public EVTradeDbContextGiaunhSE150014()
    {
    }

    public EVTradeDbContextGiaunhSE150014(DbContextOptions<EVTradeDbContextGiaunhSE150014> options)
        : base(options)
    {
    }

    public virtual DbSet<BatteryGiaunhSe150014> BatteryGiaunhSe150014s { get; set; }

    public virtual DbSet<CategoryGiaunhSe150014> CategoryGiaunhSe150014s { get; set; }

    public virtual DbSet<ContractGiaunhSe150014> ContractGiaunhSe150014s { get; set; }

    public virtual DbSet<NotificationGiaunhSe150014> NotificationGiaunhSe150014s { get; set; }

    public virtual DbSet<OrderGiaunhSe150014> OrderGiaunhSe150014s { get; set; }

    public virtual DbSet<OrderItemGiaunhSe150014> OrderItemGiaunhSe150014s { get; set; }

    public virtual DbSet<PaymentGiaunhSe150014> PaymentGiaunhSe150014s { get; set; }

    public virtual DbSet<ProductGiaunhSe150014> ProductGiaunhSe150014s { get; set; }
    
    public virtual DbSet<FavoriteListingGiaunhSe150014> FavoriteListings { get; set; }

    public virtual DbSet<ReviewGiaunhSe150014> ReviewGiaunhSe150014s { get; set; }

    public virtual DbSet<RoleGiaunhSe150014> RoleGiaunhSe150014s { get; set; }

    public virtual DbSet<StationGiaunhSe150014> StationGiaunhSe150014s { get; set; }

    public virtual DbSet<SwapTransactionGiaunhSe150014> SwapTransactionGiaunhSe150014s { get; set; }

    public virtual DbSet<UserGiaunhSe150014> UserGiaunhSe150014s { get; set; }

    public virtual DbSet<VehicleGiaunhSe150014> VehicleGiaunhSe150014s { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see https://go.microsoft.com/fwlink/?LinkId=723263.
        => optionsBuilder.UseSqlServer("Server=.;Database=SE150014_SWD392_SE1849_G1_Trading2handBatteryandEV;User Id=sa;Password=123;MultipleActiveResultSets=true;TrustServerCertificate=True;");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<BatteryGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.BatteryId).HasName("PK__BatteryG__C1C05CAE7CE9BDAE");

            entity.ToTable("BatteryGiaunhSE150014");

            entity.HasIndex(e => e.SerialNumber, "UQ__BatteryG__BED14FEE4DCE486F").IsUnique();

            entity.Property(e => e.BatteryId).HasColumnName("Battery_id");
            entity.Property(e => e.BatteryStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("battery_status");
            entity.Property(e => e.CapacityKwh)
                .HasColumnType("decimal(5, 2)")
                .HasColumnName("capacity_kwh");
            entity.Property(e => e.ChargeLevel)
                .HasColumnType("decimal(5, 2)")
                .HasColumnName("charge_level");
            entity.Property(e => e.CurrentLocationType)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("current_location_type");
            entity.Property(e => e.HealthStatus)
                .HasColumnType("decimal(5, 2)")
                .HasColumnName("health_status");
            entity.Property(e => e.LocationId).HasColumnName("location_id");
            entity.Property(e => e.SerialNumber)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("serial_number");
        });

        modelBuilder.Entity<CategoryGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.CategoryId).HasName("PK__Category__6DB28136403F420D");

            entity.ToTable("CategoryGiaunhSE150014");

            entity.HasIndex(e => e.CategoryName, "UQ__Category__5189E25566A67BEF").IsUnique();

            entity.Property(e => e.CategoryId).HasColumnName("Category_id");
            entity.Property(e => e.CategoryName)
                .HasMaxLength(100)
                .HasColumnName("category_name");
        });

        modelBuilder.Entity<ContractGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.ContractId).HasName("PK__Contract__5E2F77C212FF431A");

            entity.ToTable("ContractGiaunhSE150014");

            entity.HasIndex(e => e.OrderId, "UQ__Contract__4659622881C88B9B").IsUnique();

            entity.Property(e => e.ContractId).HasColumnName("Contract_id");
            entity.Property(e => e.ContractDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("contract_date");
            entity.Property(e => e.ContractStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("contract_status");
            entity.Property(e => e.IsSignedBuyer).HasColumnName("is_signed_buyer");
            entity.Property(e => e.IsSignedSeller).HasColumnName("is_signed_seller");
            entity.Property(e => e.OrderId).HasColumnName("order_id");
            entity.Property(e => e.TermsAndConditions).HasColumnName("terms_and_conditions");

            entity.HasOne(d => d.Order).WithOne(p => p.ContractGiaunhSe150014)
                .HasForeignKey<ContractGiaunhSe150014>(d => d.OrderId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ContractG__order__634EBE90");
        });

        modelBuilder.Entity<NotificationGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.NotificationId).HasName("PK__Notifica__8C107CBDC7A6C6E0");

            entity.ToTable("NotificationGiaunhSE150014");

            entity.Property(e => e.NotificationId).HasColumnName("Notification_id");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("created_at");
            entity.Property(e => e.IsRead).HasColumnName("is_read");
            entity.Property(e => e.Message).HasColumnName("message");
            entity.Property(e => e.NotificationType)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("notification_type");
            entity.Property(e => e.RecipientId).HasColumnName("recipient_id");

            entity.HasOne(d => d.Recipient).WithMany(p => p.NotificationGiaunhSe150014s)
                .HasForeignKey(d => d.RecipientId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Notificat__recip__6EC0713C");
        });

        modelBuilder.Entity<FavoriteListingGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__FavoriteLi__Id");
            entity.ToTable("FavoriteListingGiaunhSE150014");

            entity.Property(e => e.Id).HasColumnName("Favorite_id");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("created_at");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.ListingId).HasColumnName("listing_id");

            entity.HasOne(d => d.User).WithMany()
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__FavoriteLi__user__00000000");

            entity.HasOne(d => d.Listing).WithMany()
                .HasForeignKey(d => d.ListingId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__FavoriteLi__list__00000000");
        });

        modelBuilder.Entity<OrderGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.OrderId).HasName("PK__OrderGia__F1FF8453A4678C7F");

            entity.ToTable("OrderGiaunhSE150014");

            entity.Property(e => e.OrderId).HasColumnName("Order_id");
            entity.Property(e => e.BuyerId).HasColumnName("buyer_id");
            entity.Property(e => e.OrderDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("order_date");
            entity.Property(e => e.OrderStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("order_status");
            entity.Property(e => e.ShippingAddress).HasColumnName("shipping_address");
            entity.Property(e => e.TotalAmount)
                .HasColumnType("decimal(18, 2)")
                .HasColumnName("total_amount");

            entity.HasOne(d => d.Buyer).WithMany(p => p.OrderGiaunhSe150014s)
                .HasForeignKey(d => d.BuyerId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__OrderGiau__buyer__540C7B00");
        });

        modelBuilder.Entity<OrderItemGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.OrderItemId).HasName("PK__OrderIte__2F31262AB503329B");

            entity.ToTable("OrderItemGiaunhSE150014");

            entity.HasIndex(e => new { e.OrderId, e.ProductId }, "UQ__OrderIte__022945F7370354BD").IsUnique();

            entity.Property(e => e.OrderItemId).HasColumnName("OrderItem_id");
            entity.Property(e => e.OrderId).HasColumnName("order_id");
            entity.Property(e => e.ProductId).HasColumnName("product_id");
            entity.Property(e => e.Quantity).HasColumnName("quantity");
            entity.Property(e => e.UnitPrice)
                .HasColumnType("decimal(18, 2)")
                .HasColumnName("unit_price");

            entity.HasOne(d => d.Order).WithMany(p => p.OrderItemGiaunhSe150014s)
                .HasForeignKey(d => d.OrderId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__OrderItem__order__57DD0BE4");

            entity.HasOne(d => d.Product).WithMany(p => p.OrderItemGiaunhSe150014s)
                .HasForeignKey(d => d.ProductId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__OrderItem__produ__58D1301D");
        });

        modelBuilder.Entity<PaymentGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.PaymentId).HasName("PK__PaymentG__DA638B19CD72254E");

            entity.ToTable("PaymentGiaunhSE150014");

            entity.Property(e => e.PaymentId).HasColumnName("Payment_id");
            entity.Property(e => e.Amount)
                .HasColumnType("decimal(18, 2)")
                .HasColumnName("amount");
            entity.Property(e => e.OrderId).HasColumnName("order_id");
            entity.Property(e => e.PaymentDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("payment_date");
            entity.Property(e => e.PaymentMethod)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("payment_method");
            entity.Property(e => e.TransactionStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("transaction_status");

            entity.HasOne(d => d.Order).WithMany(p => p.PaymentGiaunhSe150014s)
                .HasForeignKey(d => d.OrderId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__PaymentGi__order__5CA1C101");
        });

        modelBuilder.Entity<ProductGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.ProductId).HasName("PK__ProductG__9833FF92BFFD16B7");

            entity.ToTable("ProductGiaunhSE150014");

            entity.Property(e => e.ProductId).HasColumnName("Product_id");
            entity.Property(e => e.BatteryCapacityKwh)
                .HasColumnType("decimal(5, 2)")
                .HasColumnName("battery_capacity_kwh");
            entity.Property(e => e.CategoryId).HasColumnName("category_id");
            entity.Property(e => e.ConditionStatus)
                .HasMaxLength(50)
                .HasColumnName("condition_status");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("created_at");
            entity.Property(e => e.Description).HasColumnName("description");
            entity.Property(e => e.IsAvailable)
                .HasDefaultValue(true)
                .HasColumnName("is_available");
            entity.Property(e => e.Manufacturer)
                .HasMaxLength(100)
                .HasColumnName("manufacturer");
            entity.Property(e => e.MileageKm).HasColumnName("mileage_km");
            entity.Property(e => e.ModelYear).HasColumnName("model_year");
            entity.Property(e => e.BatteryId).HasColumnName("battery_id");
            entity.Property(e => e.Price)
                .HasColumnType("decimal(18, 2)")
                .HasColumnName("price");
            entity.Property(e => e.ProductName)
                .HasMaxLength(255)
                .HasColumnName("product_name");
            entity.Property(e => e.SellerId).HasColumnName("seller_id");

            entity.HasOne(d => d.Category).WithMany(p => p.ProductGiaunhSe150014s)
                .HasForeignKey(d => d.CategoryId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ProductGi__categ__4F47C5E3");

            entity.HasOne(d => d.Battery).WithMany()
                .HasForeignKey(d => d.BatteryId)
                .OnDelete(DeleteBehavior.SetNull)
                .HasConstraintName("FK__ProductGi__Battery__00000000");

            entity.HasOne(d => d.Seller).WithMany(p => p.ProductGiaunhSe150014s)
                .HasForeignKey(d => d.SellerId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ProductGi__selle__503BEA1C");
        });

        modelBuilder.Entity<ReviewGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.ReviewId).HasName("PK__ReviewGi__F803F2C3AB139B2E");

            entity.ToTable("ReviewGiaunhSE150014");

            entity.HasIndex(e => new { e.ProductId, e.UserId }, "UQ__ReviewGi__AC999E84DA4210FB").IsUnique();

            entity.Property(e => e.ReviewId).HasColumnName("Review_id");
            entity.Property(e => e.Comment).HasColumnName("comment");
            entity.Property(e => e.ProductId).HasColumnName("product_id");
            entity.Property(e => e.Rating).HasColumnName("rating");
            entity.Property(e => e.ReviewDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("review_date");
            entity.Property(e => e.UserId).HasColumnName("user_id");

            entity.HasOne(d => d.Product).WithMany(p => p.ReviewGiaunhSe150014s)
                .HasForeignKey(d => d.ProductId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ReviewGia__produ__690797E6");

            entity.HasOne(d => d.User).WithMany(p => p.ReviewGiaunhSe150014s)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ReviewGia__user___69FBBC1F");
        });

        modelBuilder.Entity<RoleGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.RoleId).HasName("PK__RoleGiau__D80BB0934A488A2D");

            entity.ToTable("RoleGiaunhSE150014");

            entity.HasIndex(e => e.RoleName, "UQ__RoleGiau__783254B1B60B4511").IsUnique();

            entity.Property(e => e.RoleId).HasColumnName("Role_id");
            entity.Property(e => e.RoleName)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("role_name");
        });

        modelBuilder.Entity<StationGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.StationId).HasName("PK__StationG__55F10CA627B8644D");

            entity.ToTable("StationGiaunhSE150014");

            entity.Property(e => e.StationId).HasColumnName("Station_id");
            entity.Property(e => e.Address).HasColumnName("address");
            entity.Property(e => e.AvailableSlots).HasColumnName("available_slots");
            entity.Property(e => e.Latitude)
                .HasColumnType("decimal(10, 7)")
                .HasColumnName("latitude");
            entity.Property(e => e.Longitude)
                .HasColumnType("decimal(10, 7)")
                .HasColumnName("longitude");
            entity.Property(e => e.StationName)
                .HasMaxLength(255)
                .HasColumnName("station_name");
            entity.Property(e => e.TotalSlots).HasColumnName("total_slots");
        });

        modelBuilder.Entity<SwapTransactionGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.SwapTransactionId).HasName("PK__SwapTran__4D5DB6C64F210C6E");

            entity.ToTable("SwapTransactionGiaunhSE150014");

            // Identity column
            entity.Property(e => e.SwapTransactionId)
                .HasColumnName("swap_transaction_id");

            // Listing and bid-related properties
            entity.Property(e => e.ListingId)
                .HasColumnName("listing_id");

            entity.Property(e => e.BidderId)
                .HasColumnName("bidder_id");

            entity.Property(e => e.BidTime)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())")
                .HasColumnName("bid_time");

            entity.Property(e => e.BidAmount)
                .HasColumnType("decimal(18, 2)")
                .HasColumnName("bid_amount");

            entity.Property(e => e.BidStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasDefaultValue("Pending")
                .HasColumnName("bid_status");

            // Transaction-related properties
            entity.Property(e => e.CustomerId)
                .HasColumnName("customer_id");

            entity.Property(e => e.VehicleId)
                .HasColumnName("vehicle_id");

            entity.Property(e => e.StationId)
                .HasColumnName("station_id");

            entity.Property(e => e.BatteryInId)
                .HasColumnName("battery_in_id");

            entity.Property(e => e.BatteryOutId)
                .HasColumnName("battery_out_id");

            entity.Property(e => e.SwapFee)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("swap_fee");

            entity.Property(e => e.TimeStart)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())")
                .HasColumnName("time_start");

            entity.Property(e => e.TimeEnd)
                .HasColumnType("datetime")
                .HasColumnName("time_end");

            entity.Property(e => e.PaymentStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("payment_status");

            entity.Property(e => e.TransactionStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("transaction_status");

            entity.Property(e => e.BatteryInId).HasColumnName("battery_in_id");
            entity.Property(e => e.BatteryOutId).HasColumnName("battery_out_id");
            entity.Property(e => e.CustomerId).HasColumnName("customer_id");
            entity.Property(e => e.PaymentStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("payment_status");
            entity.Property(e => e.StationId).HasColumnName("station_id");
            entity.Property(e => e.SwapFee)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("swap_fee");
            entity.Property(e => e.TimeEnd)
                .HasColumnType("datetime")
                .HasColumnName("time_end");
            entity.Property(e => e.TimeStart)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("time_start");
            entity.Property(e => e.TransactionStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("transaction_status");
            entity.Property(e => e.VehicleId).HasColumnName("vehicle_id");

            entity.HasOne(d => d.Bidder).WithMany(p => p.SwapTransactions)
                .HasForeignKey(d => d.BidderId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SwapTransactionGiaunhSE150014_UserGiaunhSE150014_BidderId");

            entity.HasOne(d => d.Listing).WithMany(p => p.SwapTransactions)
                .HasForeignKey(d => d.ListingId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SwapTransactionGiaunhSE150014_ProductGiaunhSE150014_ListingId");
        });

        modelBuilder.Entity<UserGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.UserId).HasName("PK__UserGiau__206A9DF887B0A987");

            entity.ToTable("UserGiaunhSE150014");

            entity.HasIndex(e => e.Email, "UQ__UserGiau__AB6E61648A96312C").IsUnique();

            entity.HasIndex(e => e.Username, "UQ__UserGiau__F3DBC5728B107EB0").IsUnique();

            entity.Property(e => e.UserId).HasColumnName("User_id");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("email");
            entity.Property(e => e.FullName)
                .HasMaxLength(100)
                .HasColumnName("full_name");
            entity.Property(e => e.PasswordHash)
                .HasMaxLength(255)
                .IsUnicode(false)
                .HasColumnName("password_hash");
            entity.Property(e => e.PhoneNumber)
                .HasMaxLength(15)
                .IsUnicode(false)
                .HasColumnName("phone_number");
            entity.Property(e => e.RoleId).HasColumnName("role_id");
            entity.Property(e => e.Username)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("username");

            entity.HasOne(d => d.Role).WithMany(p => p.UserGiaunhSe150014s)
                .HasForeignKey(d => d.RoleId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__UserGiaun__role___47A6A41B");
        });

        modelBuilder.Entity<VehicleGiaunhSe150014>(entity =>
        {
            entity.HasKey(e => e.VehicleId).HasName("PK__VehicleG__CE64613D01499358");

            entity.ToTable("VehicleGiaunhSE150014");

            entity.HasIndex(e => e.VehiclePlate, "UQ__VehicleG__EEA66652C57E58C9").IsUnique();

            entity.Property(e => e.VehicleId).HasColumnName("Vehicle_id");
            entity.Property(e => e.BatteryType)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("battery_type");
            entity.Property(e => e.IsActive)
                .HasDefaultValue(true)
                .HasColumnName("is_active");
            entity.Property(e => e.ModelName)
                .HasMaxLength(100)
                .HasColumnName("model_name");
            entity.Property(e => e.OwnerId).HasColumnName("owner_id");
            entity.Property(e => e.VehiclePlate)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("vehicle_plate");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
