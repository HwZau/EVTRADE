using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class RoleGiaunhSe150014
{
    public int RoleId { get; set; }

    public string RoleName { get; set; } = null!;

    public virtual ICollection<UserGiaunhSe150014> UserGiaunhSe150014s { get; set; } = new List<UserGiaunhSe150014>();
}
